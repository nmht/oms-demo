import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { commonSchemaOptions } from '../../../commons/schemas/schema.options';

export type SystemLogDocument = SystemLog & Document;

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';
export type LogType =
  | 'request'
  | 'response'
  | 'error'
  | 'event'
  | 'healthcheck';

@Schema({ ...commonSchemaOptions, timestamps: false, collection: 'system_logs' })
export class SystemLog {
  @Prop({ required: true, enum: ['info', 'warn', 'error', 'debug'], index: true })
  level: LogLevel;

  @Prop({
    required: true,
    enum: ['request', 'response', 'error', 'event', 'healthcheck'],
    index: true,
  })
  type: LogType;

  /** e.g. "service-store", "service-studio", "service-system" */
  @Prop({ required: true, index: true })
  service: string;

  /** Optional hub grouping label e.g. "store-hub" */
  @Prop({ index: true })
  hub?: string;

  @Prop({ required: true })
  message: string;

  @Prop()
  statusCode?: number;

  /** HTTP method e.g. GET, POST */
  @Prop()
  method?: string;

  @Prop()
  path?: string;

  /** Response duration in milliseconds */
  @Prop()
  durationMs?: number;

  /** User ID if request was authenticated */
  @Prop()
  userId?: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop({ required: true, type: Date, default: () => new Date(), index: true })
  timestamp: Date;
}

export const SystemLogSchema = SchemaFactory.createForClass(SystemLog);

// TTL index: auto-delete logs older than 30 days
SystemLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });
SystemLogSchema.index({ service: 1, level: 1, timestamp: -1 });
SystemLogSchema.index({ hub: 1, timestamp: -1 });
