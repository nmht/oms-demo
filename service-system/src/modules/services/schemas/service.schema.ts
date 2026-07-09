import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type ServiceDocument = Service & Document;

@Schema(commonSchemaOptions)
export class Service extends BaseSchema {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  desc: string;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);

ServiceSchema.index({ createdAt: 1 });
