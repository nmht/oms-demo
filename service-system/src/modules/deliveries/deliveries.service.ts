import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Delivery, DeliveryDocument } from './schemas/delivery.schema';
import { CreateDeliveryDto, UpdateDeliveryDto } from './dto/delivery.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectModel(Delivery.name) private readonly deliveryModel: Model<DeliveryDocument>,
  ) {}

  async create(createDto: CreateDeliveryDto): Promise<Delivery> {
    const created = new this.deliveryModel(createDto);
    return created.save();
  }

  async findAll(queryDto: any): Promise<PaginationResponseDto<Delivery>> {
    const { skip, limit, filter, sortObject, projection } = buildQueryOptions<DeliveryDocument>(
      this.deliveryModel,
      queryDto,
    );
    const [total, data] = await Promise.all([
      this.deliveryModel.countDocuments(filter as any).exec(),
      this.deliveryModel
        .find(filter as any, projection)
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    return {
      data,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Delivery> {
    const delivery = await this.deliveryModel.findById(id).exec();
    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${id} not found`);
    }
    return delivery;
  }

  async update(id: string, updateDto: UpdateDeliveryDto): Promise<Delivery> {
    const updated = await this.deliveryModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Delivery with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<any> {
    return this.deliveryModel.findByIdAndDelete(id).exec();
  }
}
