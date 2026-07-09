import { IsString, IsNotEmpty, IsOptional, IsMongoId, IsBoolean } from 'class-validator';

export class CreatePlatformDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  logo: string; // URL link to logo image

  @IsMongoId()
  @IsNotEmpty()
  type_id: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
