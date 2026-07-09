import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MasterStatus, MasterStatusSchema } from './schemas/master-status.schema';
import { MasterStatusService } from './master-status.service';
import { MasterStatusController } from './master-status.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MasterStatus.name, schema: MasterStatusSchema },
    ]),
  ],
  controllers: [MasterStatusController],
  providers: [MasterStatusService],
  exports: [MasterStatusService],
})
export class MasterStatusesModule {}
