import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type SupplierDocument = Supplier & Document;

@Schema(commonSchemaOptions)
export class Supplier extends BaseSchema {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true, unique: true })
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Platform',
    required: true,
  })
  platform_id: MongooseSchema.Types.ObjectId;

  @Prop()
  store_url?: string;

  @Prop()
  email?: string;

  @Prop()
  phone?: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'MasterStatus',
    default: null,
  })
  status: MongooseSchema.Types.ObjectId;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop()
  notes?: string;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);

SupplierSchema.index({ platform_id: 1 });
SupplierSchema.index({ status: 1 });
SupplierSchema.index({ createdAt: 1 });
