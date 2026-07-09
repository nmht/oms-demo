import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type StoreDocument = Store & Document;

@Schema(commonSchemaOptions)
export class Store extends BaseSchema {
  @Prop({ required: true, unique: true, length: 6 })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  desc?: string;

  @Prop()
  tags?: string;

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Shop', default: [] })
  shop_ids: MongooseSchema.Types.ObjectId[];

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Delivery', default: [] })
  active_delivery_ids: MongooseSchema.Types.ObjectId[];

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'PaymentMethod', default: [] })
  active_payment_ids: MongooseSchema.Types.ObjectId[];

  @Prop({
    type: [
      {
        supplier_id: { type: MongooseSchema.Types.ObjectId, ref: 'Supplier' },
        buyer_id: { type: MongooseSchema.Types.ObjectId, ref: 'Buyer' },
        _id: false,
      },
    ],
    default: [],
  })
  assigned_suppliers: Array<{
    supplier_id: MongooseSchema.Types.ObjectId;
    buyer_id: MongooseSchema.Types.ObjectId;
  }>;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const StoreSchema = SchemaFactory.createForClass(Store);
