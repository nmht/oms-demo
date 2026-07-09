import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type PaymentMethodDocument = PaymentMethod & Document;

@Schema(commonSchemaOptions)
export class PaymentMethod extends BaseSchema {
  @Prop({ required: true, unique: true, length: 120 })
  code: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  provider: string;

  @Prop({ required: true })
  currency: string;

  @Prop({ default: 0 })
  feePercent?: number;

  @Prop({ default: 0 })
  feeFixed?: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const PaymentMethodSchema = SchemaFactory.createForClass(PaymentMethod);
