import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type UserDocument = User & Document;

@Schema({ ...commonSchemaOptions, collection: 'users', _id: true })
export class User extends BaseSchema {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({
    type: [
      {
        store_id: { type: Types.ObjectId, ref: 'Store', required: true },
        is_preferred: { type: Boolean, default: false },
        is_latest_operated: { type: Boolean, default: false },
      },
    ],
    default: [],
  })
  assigned_stores: Array<{
    store_id: Types.ObjectId;
    is_preferred: boolean;
    is_latest_operated: boolean;
  }>;

  @Prop({
    type: [
      {
        page_id: { type: Types.ObjectId, ref: 'Page', required: true },
        is_preferred: { type: Boolean, default: false },
        is_latest_operated: { type: Boolean, default: false },
      },
    ],
    default: [],
  })
  assigned_pages: Array<{
    page_id: Types.ObjectId;
    is_preferred: boolean;
    is_latest_operated: boolean;
  }>;

  @Prop({ type: String, required: false })
  avatar: string;
  // @Prop({ type: String }) // References ChatSource collection in service-booth
  // chat_source_ids: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ 'assigned_stores.store_id': 1 });
UserSchema.index({ 'assigned_pages.page_id': 1 });
UserSchema.index({ createdAt: 1 });

// Pre-save hook to enforce uniqueness of is_preferred and is_latest_operated
UserSchema.pre('save', function (next) {
  if (this.isModified('assigned_stores')) {
    let preferredCount = 0;
    let latestCount = 0;
    for (const store of this.assigned_stores) {
      if (store.is_preferred) preferredCount++;
      if (store.is_latest_operated) latestCount++;
    }
    if (preferredCount > 1 || latestCount > 1) {
      return next(
        new Error(
          'Cannot have more than one preferred or latest operated store.',
        ),
      );
    }
  }

  if (this.isModified('assigned_pages')) {
    let preferredCount = 0;
    let latestCount = 0;
    for (const page of this.assigned_pages) {
      if (page.is_preferred) preferredCount++;
      if (page.is_latest_operated) latestCount++;
    }
    if (preferredCount > 1 || latestCount > 1) {
      return next(
        new Error(
          'Cannot have more than one preferred or latest operated page.',
        ),
      );
    }
  }

  next();
});
