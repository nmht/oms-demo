import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsMongoId,
  IsIn,
  IsBoolean,
  IsObject,
} from 'class-validator';

export class CreateBuyerDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsMongoId()
  @IsNotEmpty()
  platform_id: string;

  @IsObject()
  @IsOptional()
  credentials?: any;

  @IsString()
  @IsIn(['Unverified', 'Verified', 'Suspended', 'Premium'])
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
