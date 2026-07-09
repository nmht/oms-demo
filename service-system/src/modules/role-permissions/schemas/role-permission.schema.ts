import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type RolePermissionDocument = RolePermission & Document;

@Schema(commonSchemaOptions)
export class RolePermission extends BaseSchema {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true })
  role_id: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission',
    required: true,
  })
  permission_id: mongoose.Types.ObjectId;
}

export const RolePermissionSchema =
  SchemaFactory.createForClass(RolePermission);

// Create compound index to ensure unique role-permission combinations
RolePermissionSchema.index({ role_id: 1, permission_id: 1 }, { unique: true });
RolePermissionSchema.index({ role_id: 1 });
RolePermissionSchema.index({ permission_id: 1 });
RolePermissionSchema.index({ createdAt: 1 });
