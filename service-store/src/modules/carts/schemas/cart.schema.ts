import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { BaseSchema } from '../../../commons/base.schema';

@Schema({ timestamps: true, collection: 'carts' })
export class Cart extends BaseSchema {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  })
  customer_id: mongoose.Types.ObjectId;

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }] })
  items: mongoose.Types.ObjectId[];
}

export const CartSchema = SchemaFactory.createForClass(Cart);
