import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Order, OrderSchema } from './schemas/order.schema';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { RabbitMqModule } from '../../messaging/rabbitmq.module';
import { StoreEventsController } from '../../messaging/store-events.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    RabbitMqModule,
  ],
  controllers: [OrdersController, StoreEventsController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
