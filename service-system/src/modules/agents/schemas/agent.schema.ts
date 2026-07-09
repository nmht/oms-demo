import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { BaseSchema } from '../../../commons/schemas/base.schema';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type AgentDocument = Agent & Document;

@Schema(commonSchemaOptions)
export class Agent extends BaseSchema {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: ['sales', 'support', 'billing', 'technical'] })
  type: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'MasterStatus',
    default: null,
  })
  status: MongooseSchema.Types.ObjectId;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: MongooseSchema.Types.String, ref: 'Platform' })
  platform_id?: string;

  @Prop({ type: MongooseSchema.Types.String, ref: 'Store' })
  store_id?: string;

  @Prop({ required: true })
  ownerId: string; // Reference to user from service-user
}

export const AgentSchema = SchemaFactory.createForClass(Agent);
