import { IsNotEmpty, IsString, IsMongoId, Length, IsBoolean, IsOptional } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsMongoId()
  @IsNotEmpty()
  platform_id: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
