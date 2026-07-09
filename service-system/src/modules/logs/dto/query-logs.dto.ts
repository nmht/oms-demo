import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { BaseQueryDto } from '../../../commons/dto/base-query.dto';
import { LogLevel, LogType } from '../schemas/system-log.schema';

export class QueryLogsDto extends BaseQueryDto {
  @IsOptional()
  @IsEnum(['info', 'warn', 'error', 'debug'])
  level?: LogLevel;

  @IsOptional()
  @IsEnum(['request', 'response', 'error', 'event', 'healthcheck'])
  type?: LogType;

  @IsOptional()
  @IsString()
  service?: string;

  @IsOptional()
  @IsString()
  hub?: string;

  /** ISO date string for range start */
  @IsOptional()
  @IsDateString()
  startDate?: string;

  /** ISO date string for range end */
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
