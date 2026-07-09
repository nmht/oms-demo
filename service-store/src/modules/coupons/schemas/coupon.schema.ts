import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { BaseSchema } from '../../../commons/base.schema';

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED_AMOUNT = 'fixed_amount',
}

@Schema({ timestamps: true, collection: 'coupons' })
export class Coupon extends BaseSchema {
  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  code: string;

  @Prop()
  description: string;

  @Prop({ required: true, enum: DiscountType })
  discount_type: DiscountType;

  @Prop({ required: true, min: 0 })
  discount_value: number;

  @Prop()
  start_date: Date;

  @Prop()
  end_date: Date;

  @Prop({ default: 0, min: 0 })
  min_purchase_amount: number;

  @Prop({ default: 1, min: 1 })
  max_uses: number;

  @Prop({ default: 0 })
  uses_count: number;

  @Prop({ default: true })
  is_active: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true })
  store_id: Types.ObjectId;

  @Prop({ type: String, required: true })
  created_by: string;

  @Prop({ type: String, required: true })
  modified_by: string;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);

CouponSchema.index({ code: 1, store_id: 1 });
