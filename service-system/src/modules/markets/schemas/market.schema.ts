import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type MarketDocument = Market & Document;

@Schema({ ...commonSchemaOptions, collection: 'markets' })
export class Market extends BaseSchema {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Country', required: false, default: null })
  country_id?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Language', required: false, default: null })
  language_id?: Types.ObjectId;
}

export const MarketSchema = SchemaFactory.createForClass(Market);

MarketSchema.index({ code: 1 });
MarketSchema.index({ isActive: 1 });
MarketSchema.index({ country_id: 1 });
