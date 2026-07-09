import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type RoleDocument = Role & Document;

@Schema(commonSchemaOptions)
export class Role extends BaseSchema {
  @Prop({
    required: true,
    unique: true,
  })
  name: string;

  @Prop()
  desc?: string; // Description of what this role means

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Hub' })
  hub_id?: mongoose.Types.ObjectId;

  @Prop()
  colorDisplay?: string;
}

export const RoleSchema = SchemaFactory.createForClass(Role);

RoleSchema.index({ createdAt: 1 });
