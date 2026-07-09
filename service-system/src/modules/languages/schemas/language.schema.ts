import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type LanguageDocument = Language & Document;

@Schema(commonSchemaOptions)
export class Language extends BaseSchema {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  desc: string;
}

export const LanguageSchema = SchemaFactory.createForClass(Language);
