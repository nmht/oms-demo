import {
  IsEnum,
  IsOptional,
  IsString,
  IsNumber,
  IsObject,
  IsNotEmpty,
} from 'class-validator';
import { LogLevel, LogType } from '../schemas/system-log.schema';

export class CreateLogDto {
  @IsEnum(['info', 'warn', 'error', 'debug'])
  level: LogLevel;

  @IsEnum(['request', 'response', 'error', 'event', 'healthcheck'])
  type: LogType;

  @IsNotEmpty()
  @IsString()
  service: string;

  @IsOptional()
  @IsString()
  hub?: string;

  @IsNotEmpty()
  @IsString()
  message: string;

  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @IsOptional()
  @IsString()
  method?: string;

  @IsOptional()
  @IsString()
  path?: string;

  @IsOptional()
  @IsNumber()
  durationMs?: number;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  timestamp?: Date;
}
