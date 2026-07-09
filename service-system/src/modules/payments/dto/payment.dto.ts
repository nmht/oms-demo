import { PartialType } from '@nestjs/mapped-types';

export class CreatePaymentMethodDto {
  code: string;
  name: string;
  provider: string;
  currency: string;
  feePercent?: number;
  feeFixed?: number;
  isActive?: boolean;
}

export class UpdatePaymentMethodDto extends PartialType(CreatePaymentMethodDto) {}
