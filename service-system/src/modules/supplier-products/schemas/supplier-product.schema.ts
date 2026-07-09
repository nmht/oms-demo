import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type SupplierProductDocument = SupplierProduct & Document;

@Schema(commonSchemaOptions)
export class SupplierProduct extends BaseSchema {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Supplier',
    required: true,
  })
  supplier_id: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  external_sku: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String })
  product_url: string;

  @Prop({ type: Number, required: true })
  cost_price: number;

  @Prop({
    type: String,
    enum: ['unloaded', 'loaded_to_store'],
    default: 'unloaded',
  })
  load_status: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const SupplierProductSchema = SchemaFactory.createForClass(SupplierProduct);

SupplierProductSchema.index({ supplier_id: 1 });
SupplierProductSchema.index({ external_sku: 1 });
SupplierProductSchema.index({ load_status: 1 });
SupplierProductSchema.index({ createdAt: 1 });
