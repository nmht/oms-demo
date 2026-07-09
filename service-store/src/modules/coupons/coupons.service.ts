import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon } from './schemas/coupon.schema';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(
    @InjectModel(Coupon.name) private readonly couponModel: Model<Coupon>,
  ) {}

  async create(createCouponDto: CreateCouponDto, userId: string): Promise<Coupon> {
    const coupon = new this.couponModel({
      ...createCouponDto,
      created_by: userId,
      modified_by: userId,
    });
    return coupon.save();
  }

  async findAll(store_id: string): Promise<Coupon[]> {
    return this.couponModel.find({ store_id }).exec();
  }

  async findOne(id: string, store_id: string): Promise<Coupon | null> {
    return this.couponModel.findOne({ _id: id, store_id }).exec();
  }

  async update(
    id: string,
    updateCouponDto: Partial<CreateCouponDto>,
    userId: string,
    store_id: string,
  ): Promise<Coupon | null> {
    const updatePayload = {
      ...updateCouponDto,
      modified_by: userId,
    };
    return this.couponModel
      .findOneAndUpdate({ _id: id, store_id }, updatePayload, { new: true })
      .exec();
  }

  async remove(id: string, store_id: string): Promise<Coupon | null> {
    return this.couponModel.findOneAndDelete({ _id: id, store_id }).exec();
  }
}

