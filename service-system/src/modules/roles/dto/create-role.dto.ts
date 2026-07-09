import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsMongoId,
  IsHexColor,
} from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsOptional()
  @IsMongoId()
  hub_id?: string;

  @IsHexColor()
  @IsNotEmpty()
  colorDisplay: string;
}
