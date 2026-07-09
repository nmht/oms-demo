import { PartialType } from '@nestjs/mapped-types';
import { CreatePlatformTypeDto } from './create-platform-type.dto';

export class UpdatePlatformTypeDto extends PartialType(CreatePlatformTypeDto) {}
