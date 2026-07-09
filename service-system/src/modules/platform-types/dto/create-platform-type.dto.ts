import { IsNotEmpty, IsString, IsHexColor } from 'class-validator';

export class CreatePlatformTypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  desc: string;

  @IsHexColor()
  @IsNotEmpty()
  colorDisplay: string;
}
