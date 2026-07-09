import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  IsArray,
  IsBoolean,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  desc?: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  stock_quantity: number;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  category_id: string[];

  @IsString()
  @IsNotEmpty()
  listed_at: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  supplier_id?: string;

  @IsString()
  @IsOptional()
  supplier_product_link?: string;

  @IsString()
  @IsOptional()
  supplier_sku?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  cost_price?: number;
}
