import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateStoreDto {
  @IsMongoId()
  @IsNotEmpty()
  _id: string;
}
