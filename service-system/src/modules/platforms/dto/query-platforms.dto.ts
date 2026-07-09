import { IsOptional, IsString } from 'class-validator';
import { BaseQueryDto } from '../../../commons/dto/base-query.dto';

export class QueryPlatformsDto extends BaseQueryDto {
  /**
   * Comma-separated list of platform IDs.
   * When provided, only those specific platforms are returned.
   * Example: ?ids=abc123,def456,ghi789
   */
  @IsOptional()
  @IsString()
  ids?: string;
}

