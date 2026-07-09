import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SupplierProduct, SupplierProductDocument } from './schemas/supplier-product.schema';
import { CreateSupplierProductDto } from './dto/create-supplier-product.dto';
import { UpdateSupplierProductDto } from './dto/update-supplier-product.dto';
import { QuerySupplierProductsDto } from './dto/query-supplier-products.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class SupplierProductsService {
  constructor(
    @InjectModel(SupplierProduct.name)
    private readonly model: Model<SupplierProductDocument>,
  ) {}

  async create(dto: CreateSupplierProductDto): Promise<SupplierProduct> {
    const created = new this.model({
      ...dto,
      supplier_id: new Types.ObjectId(dto.supplier_id),
    });
    return created.save();
  }

  async findAll(
    queryDto: QuerySupplierProductsDto,
    baseFilter: Record<string, any> = {},
  ): Promise<PaginationResponseDto<SupplierProduct>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<SupplierProductDocument>(this.model, queryDto);

    const mergedFilter = { ...(filter as any), ...(baseFilter || {}) };

    // Convert supplier_id string filter to ObjectId if present
    if (mergedFilter.supplier_id && typeof mergedFilter.supplier_id === 'string') {
      mergedFilter.supplier_id = new Types.ObjectId(mergedFilter.supplier_id);
    }

    const [total, data] = await Promise.all([
      this.model.countDocuments(mergedFilter as any).exec(),
      this.model
        .find(mergedFilter as any, projection)
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<SupplierProduct> {
    const item = await this.model.findById(id).exec();
    if (!item) {
      throw new NotFoundException(`SupplierProduct with ID ${id} not found`);
    }
    return item;
  }

  async update(id: string, dto: UpdateSupplierProductDto): Promise<SupplierProduct> {
    const updateData: any = { ...dto };
    if (dto.supplier_id) {
      updateData.supplier_id = new Types.ObjectId(dto.supplier_id);
    }
    const item = await this.model
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    if (!item) {
      throw new NotFoundException(`SupplierProduct with ID ${id} not found`);
    }
    return item;
  }

  async remove(id: string): Promise<any> {
    return this.model.findByIdAndDelete(id).exec();
  }
}
