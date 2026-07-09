import { IsOptional, IsString, IsIn } from 'class-validator';

export class UpdatePermissionDto {
  @IsOptional()
  @IsString()
  @IsIn(['read', 'write', 'delete'])
  name?: string;

  @IsOptional()
  @IsString()
  desc?: string;
}
