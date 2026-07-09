import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type PlatformTypeDocument = PlatformType & Document;

@Schema(commonSchemaOptions)
export class PlatformType extends BaseSchema {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  desc: string;

  @Prop({
    required: true,
    unique: true,
  })
  colorDisplay: string;
}

export const PlatformTypeSchema = SchemaFactory.createForClass(PlatformType);
