import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type HubDocument = Hub & Document;

@Schema(commonSchemaOptions)
export class Hub extends BaseSchema {
  @Prop({
    required: true,
    unique: true,
  })
  name: string;

  @Prop()
  desc?: string;

  @Prop({
    required: true,
    unique: true,
  })
  colorDisplay: string;
}

export const HubSchema = SchemaFactory.createForClass(Hub);

HubSchema.index({ createdAt: 1 });
