import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlatformTypesController } from './platform-types.controller';
import { PlatformTypesService } from './platform-types.service';
import {
  PlatformType,
  PlatformTypeSchema,
} from './schemas/platform-type.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PlatformType.name, schema: PlatformTypeSchema },
    ]),
  ],
  controllers: [PlatformTypesController],
  providers: [PlatformTypesService],
  exports: [PlatformTypesService],
})
export class PlatformTypesModule {}
