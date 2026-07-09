import { IsString, IsNotEmpty, IsArray, IsMongoId } from 'class-validator';

export class CreateCartDto {
  @IsMongoId()
  @IsNotEmpty()
  customer_id: string;

  @IsArray()
  @IsMongoId({ each: true })
  items: string[];
}
