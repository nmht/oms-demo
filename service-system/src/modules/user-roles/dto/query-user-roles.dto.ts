import { BaseQueryDto } from '../../../commons/dto/base-query.dto';
import { IsOptional, IsString } from 'class-validator';

export class QueryUserRolesDto extends BaseQueryDto {
  @IsOptional()
  @IsString()
  user_id?: string;
}
