import { IsOptional, IsString } from 'class-validator';
import { BaseQueryDto } from '../../../commons/dto/base-query.dto';

export class QueryMyStoresDto extends BaseQueryDto {
  @IsOptional()
  @IsString()
  sort?: string;

  @IsOptional()
  @IsString()
  is_preferred?: string;

  @IsOptional()
  @IsString()
  is_latest_operated?: string;
}
