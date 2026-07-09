import {
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUppercase,
  MaxLength,
} from 'class-validator';

export class CreateMarketDto {
  @IsString()
  @IsNotEmpty()
  @IsUppercase()
  @MaxLength(10)
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsMongoId()
  country_id?: string;

  @IsOptional()
  @IsMongoId()
  language_id?: string;
}
