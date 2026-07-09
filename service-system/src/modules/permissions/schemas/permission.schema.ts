import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type PermissionDocument = Permission & Document;

@Schema(commonSchemaOptions)
export class Permission extends BaseSchema {
  @Prop({
    required: true,
    unique: true,
  })
  name: string; // Namespaced capability key: e.g., "system.platforms.write"

  @Prop()
  desc?: string; // Description of what the permission allows
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);

PermissionSchema.index({ createdAt: 1 });
