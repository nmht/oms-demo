import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  IsArray,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  pwd?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  role_ids?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  store_ids?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  page_ids?: string[];

  // @IsOptional()
  // @IsArray()
  // @IsString({ each: true })
  // chat_source_ids?: string[];
}
