import { IsNotEmpty, IsOptional, IsString, IsHexColor } from 'class-validator';

export class CreateHubDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsHexColor()
  @IsNotEmpty()
  colorDisplay: string;
}
