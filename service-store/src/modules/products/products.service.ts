import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Product } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { PaginatedResult } from '../../commons/dto/api-response.dto';

export interface ProductQueryOptions {
  page?: number; // 1-based
  limit?: number; // default 20
  sort?: 'name' | 'price' | 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
  category?: string; // category_id contains this (ObjectId string)
  inStock?: boolean; // stock_quantity > 0
  search?: string; // partial match on name or desc
  publishedOnly?: boolean; // when true, filter is_publish: true
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    userId: string,
  ): Promise<Product> {
    const createdProduct = new this.productModel({
      ...createProductDto,
      created_by: userId,
      modified_by: userId,
    });
    return createdProduct.save();
  }


  private buildFilter(
    storeId: string,
    options: ProductQueryOptions,
  ): FilterQuery<Product> {
    const { minPrice, maxPrice, category, inStock, search, publishedOnly } =
      options;

    const filter: FilterQuery<Product> = {
      listed_at: storeId,
      isActive: true,
    } as any;

    if (publishedOnly) {
      (filter as any).is_publish = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      (filter as any).price = {} as any;
      if (minPrice !== undefined) (filter as any).price.$gte = minPrice;
      if (maxPrice !== undefined) (filter as any).price.$lte = maxPrice;
    }

    if (category) {
      if (Types.ObjectId.isValid(category)) {
        (filter as any).category_id = { $in: [new Types.ObjectId(category)] };
      } else {
        (filter as any).category_id = { $in: [category] };
      }
    }

    if (inStock !== undefined) {
      (filter as any).stock_quantity = inStock ? { $gt: 0 } : { $lte: 0 };
    }

    if (search && search.trim().length > 0) {
      const regex = new RegExp(search.trim(), 'i');
      (filter as any).$or = [{ name: regex }, { desc: regex }];
    }

    return filter;
  }


  async find(
    storeId: string,
    options: ProductQueryOptions = {},
  ): Promise<PaginatedResult<any>> {
    const {
      page = 1,
      limit = 20,
      sort = 'created_at',
      order = 'desc',
    } = options;

    const filter = this.buildFilter(storeId, options);

    const skip = (Math.max(page, 1) - 1) * Math.max(limit, 1);
    const sortSpec: Record<string, 1 | -1> = {
      [sort]: order === 'asc' ? 1 : -1,
    };

    const [itemsRaw, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate({ path: 'category_id', select: 'name' })
        .sort(sortSpec)
        .skip(skip)
        .limit(Math.max(limit, 1))
        .lean()
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);

    const items = (itemsRaw || []).map((p: any) => {
      const { category_id, ...rest } = p;
      return { ...rest, category: category_id };
    });

    const pages = Math.max(1, Math.ceil(total / Math.max(limit, 1)));

    return { items, total, page: Math.max(page, 1), pages };
  }

  async findOne(id: string): Promise<Product | null> {
    return this.productModel.findById(id).exec();
  }

  async update(
    id: string,
    updateProductDto: any,
    userId: string,
  ): Promise<Product | null> {
    const updatePayload = {
      ...updateProductDto,
      modified_by: userId,
    };
    return this.productModel
      .findByIdAndUpdate(id, updatePayload, { new: true })
      .exec();
  }

  async remove(id: string): Promise<Product | null> {
    return this.productModel.findByIdAndDelete(id).exec();
  }
}
