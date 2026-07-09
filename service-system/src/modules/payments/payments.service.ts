import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaymentMethod, PaymentMethodDocument } from './schemas/payment.schema';
import { CreatePaymentMethodDto, UpdatePaymentMethodDto } from './dto/payment.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(PaymentMethod.name) private readonly paymentModel: Model<PaymentMethodDocument>,
  ) {}

  async create(createDto: CreatePaymentMethodDto): Promise<PaymentMethod> {
    const created = new this.paymentModel(createDto);
    return created.save();
  }

  async findAll(queryDto: any): Promise<PaginationResponseDto<PaymentMethod>> {
    const { skip, limit, filter, sortObject, projection } = buildQueryOptions<PaymentMethodDocument>(
      this.paymentModel,
      queryDto,
    );
    const [total, data] = await Promise.all([
      this.paymentModel.countDocuments(filter as any).exec(),
      this.paymentModel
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

  async findOne(id: string): Promise<PaymentMethod> {
    const pm = await this.paymentModel.findById(id).exec();
    if (!pm) {
      throw new NotFoundException(`Payment Method with ID ${id} not found`);
    }
    return pm;
  }

  async update(id: string, updateDto: UpdatePaymentMethodDto): Promise<PaymentMethod> {
    const updated = await this.paymentModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Payment Method with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<any> {
    return this.paymentModel.findByIdAndDelete(id).exec();
  }
}
