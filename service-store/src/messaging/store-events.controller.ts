import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from '../modules/orders/schemas/order.schema';

@Controller()
export class StoreEventsController {
  private readonly logger = new Logger(StoreEventsController.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  @EventPattern('fulfillment.confirmed')
  async handleFulfillmentConfirmed(
    @Payload() data: { store_order_id: string; supplier_order_id: string },
  ) {
    this.logger.log(
      `Fulfillment confirmed for order ${data.store_order_id}`,
    );
    await this.orderModel.findByIdAndUpdate(data.store_order_id, {
      status: 'confirmed',
    });
  }

  @EventPattern('fulfillment.shipped')
  async handleFulfillmentShipped(
    @Payload()
    data: {
      store_order_id: string;
      tracking_number: string;
      tracking_url?: string;
      shipping_carrier?: string;
    },
  ) {
    this.logger.log(
      `Fulfillment shipped for order ${data.store_order_id}, tracking: ${data.tracking_number}`,
    );
    await this.orderModel.findByIdAndUpdate(data.store_order_id, {
      status: 'shipped',
      tracking_number: data.tracking_number,
      tracking_url: data.tracking_url,
      shipping_carrier: data.shipping_carrier,
    });
  }

  @EventPattern('fulfillment.failed')
  async handleFulfillmentFailed(
    @Payload() data: { store_order_id: string; failure_reason: string },
  ) {
    this.logger.warn(
      `Fulfillment failed for order ${data.store_order_id}: ${data.failure_reason}`,
    );
    // Keep order in pending — admin will handle manually via service-inventory
  }
}
