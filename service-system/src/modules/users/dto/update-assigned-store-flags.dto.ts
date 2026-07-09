import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateAssignedStoreFlagsDto {
  @IsOptional()
  @IsBoolean()
  is_preferred?: boolean;

  @IsOptional()
  @IsBoolean()
  is_latest_operated?: boolean;
}

