import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type CustomerDocument = Customer & Document;

@Schema(commonSchemaOptions)
export class Customer extends BaseSchema {
  @Prop({ required: true })
  name: string;

  @Prop({ type: String, ref: 'ChatSource', required: true })
  source_id: string;

  @Prop()
  desc: string;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

CustomerSchema.index({ name: 1 });
CustomerSchema.index({ source_id: 1 });
CustomerSchema.index({ createdAt: 1 });
