import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { BaseSchema } from '../../../commons/base.schema';

@Schema({ _id: false })
export class ShippingAddress {
  @Prop({ type: String, required: true })
  street: string;

  @Prop({ type: String, required: true })
  city: string;

  @Prop({ type: String, required: true })
  state: string;

  @Prop({ type: String, required: true })
  zip_code: string;

  @Prop({ type: String, required: true })
  country: string;
}

export const ShippingAddressSchema =
  SchemaFactory.createForClass(ShippingAddress);

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true })
  product_id: mongoose.Types.ObjectId;

  @Prop({ type: String, required: true })
  product_name: string;

  @Prop({ type: Number, required: true, min: 0 })
  price: number;

  @Prop({ type: Number, required: true, min: 1 })
  quantity: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true, collection: 'orders' })
export class Order extends BaseSchema {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  })
  owner_id: mongoose.Types.ObjectId;

  @Prop({ type: String, required: true })
  store_id: string;

  @Prop({
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
  })
  status: string;

  @Prop({ type: Number, required: true, min: 0 })
  total_amount: number;

  @Prop({ type: [OrderItemSchema], required: true })
  items: OrderItem[];

  @Prop({ type: ShippingAddressSchema, required: true })
  shipping_address: ShippingAddress;

  @Prop({
    type: String,
    enum: ['credit_card', 'cod', 'bank_transfer'],
    required: true,
  })
  payment_method: string;

  @Prop({
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  })
  payment_status: string;

  @Prop({ type: String })
  note?: string;

  @Prop({ type: String, required: true })
  created_by: string;

  @Prop({ type: String, required: true })
  modified_by: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

OrderSchema.index({ store_id: 1 });
