import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type BuyerDocument = Buyer & Document;

@Schema(commonSchemaOptions)
export class Buyer extends BaseSchema {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Platform',
    required: true,
  })
  platform_id: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.Mixed })
  credentials?: any;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'MasterStatus',
    default: null,
  })
  status: MongooseSchema.Types.ObjectId;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const BuyerSchema = SchemaFactory.createForClass(Buyer);

BuyerSchema.index({ platform_id: 1 });
BuyerSchema.index({ status: 1 });
BuyerSchema.index({ createdAt: 1 });
