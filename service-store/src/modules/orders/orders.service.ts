import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Order } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaginatedResult } from '../../commons/dto/api-response.dto';

export interface OrderQueryOptions {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}
@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
    @Inject('INVENTORY_SERVICE') private readonly inventoryClient: ClientProxy,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const createdOrder = new this.orderModel(createOrderDto);
    const savedOrder = await createdOrder.save();

    // Emit order.confirmed event for fulfillment (all orders are confirmed by default)
    try {
      this.inventoryClient.emit('order.confirmed', {
        store_order_id: (savedOrder as any)._id.toString(),
        store_id: savedOrder.store_id,
        items: savedOrder.items,
        shipping_address: savedOrder.shipping_address,
        total_amount: savedOrder.total_amount,
        created_at: new Date().toISOString(),
      });
      this.logger.log(
        `Emitted order.confirmed for order ${(savedOrder as any)._id}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to emit order.confirmed for order ${(savedOrder as any)._id}`,
        error,
      );
      // Order is still saved — fulfillment can be retried manually
    }

    return savedOrder;
  }

  async findAll(): Promise<Order[]> {
    return this.orderModel.find().exec();
  }

  async findByStoreIdWithCount(
    storeId: string,
    options: OrderQueryOptions = {},
  ): Promise<PaginatedResult<Order>> {
    const {
      page = 1,
      limit = 20,
      sort = 'createdAt',
      order = 'desc',
    } = options;

    const filter = { store_id: storeId };

    const skip = (Math.max(page, 1) - 1) * Math.max(limit, 1);
    const sortSpec: Record<string, 1 | -1> = {
      [sort]: order === 'asc' ? 1 : -1,
    };

    const [items, total] = await Promise.all([
      this.orderModel
        .find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(Math.max(limit, 1))
        .exec(),
      this.orderModel.countDocuments(filter).exec(),
    ]);

    const pages = Math.max(1, Math.ceil(total / Math.max(limit, 1)));

    return { items, total, page: Math.max(page, 1), pages };
  }

  async getOrderStatistics(storeId: string): Promise<any> {
    const now = new Date();
    
    // Current month
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    
    // Last month
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const matchCurrent = { store_id: storeId, createdAt: { $gte: startOfCurrentMonth, $lte: endOfCurrentMonth } };
    const matchLast = { store_id: storeId, createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } };

    const [
      currentTotal, lastTotal,
      currentShipped, lastShipped,
      currentProcessing, lastProcessing,
      currentFailed, lastFailed
    ] = await Promise.all([
      this.orderModel.countDocuments(matchCurrent),
      this.orderModel.countDocuments(matchLast),
      
      this.orderModel.countDocuments({ ...matchCurrent, status: 'shipped' }),
      this.orderModel.countDocuments({ ...matchLast, status: 'shipped' }),
      
      this.orderModel.countDocuments({ ...matchCurrent, status: 'confirmed' }),
      this.orderModel.countDocuments({ ...matchLast, status: 'confirmed' }),
      
      this.orderModel.countDocuments({ ...matchCurrent, payment_status: 'failed' }),
      this.orderModel.countDocuments({ ...matchLast, payment_status: 'failed' })
    ]);

    const calculatePercentage = (current: number, last: number) => {
      if (last === 0) return current > 0 ? 100 : 0;
      return Number((((current - last) / last) * 100).toFixed(1));
    };

    return {
      total: {
        count: currentTotal,
        percentage: calculatePercentage(currentTotal, lastTotal),
        isIncrease: currentTotal >= lastTotal
      },
      shipped: {
        count: currentShipped,
        percentage: calculatePercentage(currentShipped, lastShipped),
        isIncrease: currentShipped >= lastShipped
      },
      processing: {
        count: currentProcessing,
        percentage: calculatePercentage(currentProcessing, lastProcessing),
        isIncrease: currentProcessing >= lastProcessing
      },
      failed: {
        count: currentFailed,
        percentage: calculatePercentage(currentFailed, lastFailed),
        isIncrease: currentFailed >= lastFailed
      }
    };
  }

  async findOne(id: string): Promise<Order | null> {
    return this.orderModel.findById(id).exec();
  }

  async update(id: string, updateOrderDto: any): Promise<Order | null> {
    return this.orderModel
      .findByIdAndUpdate(id, updateOrderDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any> {
    const result = await this.orderModel.findByIdAndDelete(id).exec();
    if (!result) {
      return { success: false, message: 'Order not found' };
    }
    return {
      success: true,
      message: 'Order deleted successfully',
      data: result,
    };
  }
}
