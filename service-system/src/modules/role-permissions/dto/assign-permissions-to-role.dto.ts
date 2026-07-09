import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AssignPermissionsToRoleDto {
  @IsString()
  @IsNotEmpty()
  role_id: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  permission_ids: string[];

  @IsOptional()
  @IsString()
  created_by?: string;
}
