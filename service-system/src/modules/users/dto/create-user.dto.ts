import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsArray,
  ArrayNotEmpty,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  pwd: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
  role_ids: string[];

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
