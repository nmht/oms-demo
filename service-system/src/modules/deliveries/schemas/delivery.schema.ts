import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type DeliveryDocument = Delivery & Document;

@Schema(commonSchemaOptions)
export class Delivery extends BaseSchema {
  @Prop({ required: true, unique: true, length: 120 })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  website?: string;

  @Prop()
  integration?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const DeliverySchema = SchemaFactory.createForClass(Delivery);
