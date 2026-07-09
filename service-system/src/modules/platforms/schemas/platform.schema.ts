import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type PlatformDocument = Platform & Document;

@Schema(commonSchemaOptions)
export class Platform extends BaseSchema {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  logo: string; // URL link to logo image

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'PlatformType',
    required: true,
  })
  type_id: MongooseSchema.Types.ObjectId; // Foreign key to PlatformTypes

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const PlatformSchema = SchemaFactory.createForClass(Platform);
