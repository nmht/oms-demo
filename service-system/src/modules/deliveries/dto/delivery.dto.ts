import { PartialType } from '@nestjs/mapped-types';

export class CreateDeliveryDto {
  code: string;
  name: string;
  website?: string;
  integration?: string;
  isActive?: boolean;
}

export class UpdateDeliveryDto extends PartialType(CreateDeliveryDto) {}
