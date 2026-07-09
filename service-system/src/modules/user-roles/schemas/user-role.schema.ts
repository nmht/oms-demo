import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type UserRoleDocument = UserRole & Document;

@Schema({ ...commonSchemaOptions, collection: 'user_roles' })
export class UserRole extends BaseSchema {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user_id: mongoose.Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true })
  role_id: mongoose.Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true })
  hub_id: mongoose.Types.ObjectId;
}

export const UserRoleSchema = SchemaFactory.createForClass(UserRole);

// Ensure each user has only one role per hub

UserRoleSchema.index({ user_id: 1, hub_id: 1 }, { unique: true });
