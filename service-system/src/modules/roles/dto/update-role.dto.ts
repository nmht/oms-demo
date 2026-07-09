import { IsOptional, IsString, IsMongoId, IsHexColor } from 'class-validator';

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsOptional()
  @IsMongoId()
  hub_id?: string;

  @IsOptional()
  @IsHexColor()
  colorDisplay?: string;
}
