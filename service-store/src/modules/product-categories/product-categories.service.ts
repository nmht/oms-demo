import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { ProductCategory } from './schemas/product-category.schema';
import { CreateProductCategoryDto } from './dto/create-product-category.dto';
import { QueryProductCategoriesDto } from './dto/query-product-categories.dto';

@Injectable()
export class ProductCategoriesService {
  constructor(
    @InjectModel(ProductCategory.name)
    private readonly productCategoryModel: Model<ProductCategory>,
  ) {}

  async create(
    createProductCategoryDto: CreateProductCategoryDto,
  ): Promise<ProductCategory> {
    const createdProductCategory = new this.productCategoryModel(
      createProductCategoryDto,
    );
    return createdProductCategory.save();
  }

  async findAll(): Promise<ProductCategory[]> {
    return this.productCategoryModel.find().exec();
  }

  async findAllWithCount(
    query: QueryProductCategoriesDto,
  ): Promise<{
    items: ProductCategory[];
    total: number;
    page: number;
    pages: number;
  }> {
    const {
      page = 1,
      limit = 20,
      sort = 'createdAt',
      order = 'desc',
      search,
    } = query;

    const filter: FilterQuery<ProductCategory> = {} as any;
    if (search && search.trim().length > 0) {
      const regex = new RegExp(search.trim(), 'i');
      (filter as any).name = regex;
    }

    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 20));
    const safePage = Math.max(1, Number(page) || 1);
    const skip = (safePage - 1) * safeLimit;

    const sortSpec: Record<string, 1 | -1> = {
      [sort]: order === 'asc' ? 1 : -1,
    };

    const [items, total] = await Promise.all([
      this.productCategoryModel
        .find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(safeLimit)
        .exec(),
      this.productCategoryModel.countDocuments(filter).exec(),
    ]);

    const pages = Math.max(1, Math.ceil(total / safeLimit));

    return { items, total, page: safePage, pages };
  }

  async findOne(id: string): Promise<ProductCategory | null> {
    return this.productCategoryModel.findById(id).exec();
  }

  async update(
    id: string,
    updateProductCategoryDto: any,
  ): Promise<ProductCategory | null> {
    return this.productCategoryModel
      .findByIdAndUpdate(id, updateProductCategoryDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any> {
    return this.productCategoryModel.findByIdAndDelete(id).exec();
  }
}
