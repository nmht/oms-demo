import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export class CreateAgentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['sales', 'support', 'billing', 'technical'])
  @IsNotEmpty()
  type: string;

  @IsEnum(['Available', 'Busy', 'On-Leave'])
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  platform_id?: string;

  @IsString()
  @IsOptional()
  store_id?: string;

  @IsString()
  @IsNotEmpty()
  ownerId: string;
}
