import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type PageDocument = Page & Document;

@Schema(commonSchemaOptions)
export class Page extends BaseSchema {
  @Prop({ required: true, unique: true, length: 6 })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Platform',
    required: true,
  })
  platform_id: MongooseSchema.Types.ObjectId;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const PageSchema = SchemaFactory.createForClass(Page);

PageSchema.index({ platform_id: 1 });
PageSchema.index({ createdAt: 1 });
