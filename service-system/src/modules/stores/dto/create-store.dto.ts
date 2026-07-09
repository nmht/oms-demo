import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsMongoId,
  Length,
  IsBoolean,
} from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  desc?: string;

  @IsString()
  @IsOptional()
  tags?: string;

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  shop_ids?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
