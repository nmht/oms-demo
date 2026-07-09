import { IsNotEmpty, IsOptional, IsString, IsIn } from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['read', 'write', 'delete'])
  name: string;

  @IsOptional()
  @IsString()
  desc?: string;
}
