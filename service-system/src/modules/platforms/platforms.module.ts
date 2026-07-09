import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlatformsController } from './platforms.controller';
import { PlatformsEventsController } from './platforms.event.controller';
import { PlatformsService } from './platforms.service';
import { Platform, PlatformSchema } from './schemas/platform.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Platform.name, schema: PlatformSchema },
    ]),
  ],
  controllers: [PlatformsController, PlatformsEventsController],
  providers: [PlatformsService],
  exports: [PlatformsService],
})
export class PlatformsModule {}
