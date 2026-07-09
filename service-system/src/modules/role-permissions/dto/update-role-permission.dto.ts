import { IsOptional, IsString } from 'class-validator';

export class UpdateRolePermissionDto {
  @IsOptional()
  @IsString()
  role_id?: string;

  @IsOptional()
  @IsString()
  permission_id?: string;

  @IsOptional()
  @IsString()
  modified_by?: string;
}
