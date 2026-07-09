import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type MasterStatusDocument = MasterStatus & Document;

@Schema(commonSchemaOptions)
export class MasterStatus extends BaseSchema {
  @Prop({ required: true, index: true })
  category: string; // e.g., 'BUYER_STATUS', 'ORDER_STATUS'

  @Prop({ required: true, index: true })
  code: string; // e.g., 'VERIFIED', 'PREMIUM'

  @Prop({ required: true })
  label: string; // Display label (e.g., 'Verified')

  @Prop()
  shortLabel?: string; // Short label for mobile

  @Prop()
  colorWeb?: string; // Hex code for web

  @Prop()
  colorMobile?: string; // Hex code for mobile

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

export const MasterStatusSchema = SchemaFactory.createForClass(MasterStatus);

// Ensure unique combination of category and code
MasterStatusSchema.index({ category: 1, code: 1 }, { unique: true });
