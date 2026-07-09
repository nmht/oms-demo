import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Supplier, SupplierDocument } from './schemas/supplier.schema';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { QuerySuppliersDto } from './dto/query-suppliers.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectModel(Supplier.name)
    private readonly supplierModel: Model<SupplierDocument>,
  ) {}

  async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    const { name } = createSupplierDto;
    const existingByName = await this.supplierModel.findOne({ name }).exec();
    if (existingByName) {
      throw new ConflictException(
        `Supplier with name '${name}' already exists.`,
      );
    }
    const createdSupplier = new this.supplierModel(createSupplierDto);
    return createdSupplier.save();
  }

  async findAll(
    queryDto: QuerySuppliersDto,
    baseFilter: Record<string, any> = {},
  ): Promise<PaginationResponseDto<Supplier>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<SupplierDocument>(this.supplierModel, queryDto);

    const mergedFilter = { ...(filter as any), ...(baseFilter || {}) };

    const [total, data] = await Promise.all([
      this.supplierModel.countDocuments(mergedFilter as any).exec(),
      this.supplierModel
        .find(mergedFilter as any, projection)
        .populate('platform_id')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const transformedData = data.map((supplier) => {
      const { platform_id, ...rest } = supplier as any;
      return {
        ...rest,
        platform: platform_id,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: transformedData,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Supplier> {
    const supplier = await this.supplierModel
      .findById(id)
      .populate('platform_id')
      .exec();
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async update(
    id: string,
    updateSupplierDto: UpdateSupplierDto,
  ): Promise<Supplier> {
    const { name } = updateSupplierDto;
    if (name) {
      const existingByName = await this.supplierModel
        .findOne({ name, _id: { $ne: id } })
        .exec();
      if (existingByName) {
        throw new ConflictException(
          `Supplier with name '${name}' already exists.`,
        );
      }
    }

    const supplier = await this.supplierModel
      .findByIdAndUpdate(id, updateSupplierDto, { new: true })
      .exec();
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async remove(id: string): Promise<any> {
    return this.supplierModel.findByIdAndDelete(id).exec();
  }
}
