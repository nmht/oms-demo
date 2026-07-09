import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRolePermissionDto {
  @IsString()
  @IsNotEmpty()
  role_id: string;

  @IsString()
  @IsNotEmpty()
  permission_id: string;

  @IsOptional()
  @IsString()
  created_by?: string;
}
