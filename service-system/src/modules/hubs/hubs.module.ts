import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HubsController } from './hubs.controller';
import { HubsService } from './hubs.service';
import { Hub, HubSchema } from './schemas/hub.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Hub.name, schema: HubSchema }])],
  controllers: [HubsController],
  providers: [HubsService],
  exports: [HubsService],
})
export class HubsModule {}
