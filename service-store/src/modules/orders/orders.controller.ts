import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './schemas/order.schema';
import { SuccessResponse, PaginatedResult } from '../../commons/dto/api-response.dto';
import { GatewayUser as GatewayUserType } from '../../auth/gateway-auth.service';
import { GatewayUser } from '../../auth/gateway-user.decorator';
import { RequireStoreAccess } from '../../auth/store-access.guard';
import { Resource } from '../../auth/resource.decorator';

@RequireStoreAccess()
@Resource('orders')
@Controller('store/:storeId/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(
    @Param('storeId') storeId: string,
    @Body() createOrderDto: CreateOrderDto,
    @GatewayUser() user: GatewayUserType,
  ): Promise<SuccessResponse<Order>> {
    createOrderDto.store_id = storeId;
    const order = await this.ordersService.create(createOrderDto);
    return new SuccessResponse('Order created successfully.', order);
  }

  @Get()
  async findAll(
    @Param('storeId') storeId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sort') sort?: string,
    @Query('order') order?: 'asc' | 'desc',
  ): Promise<SuccessResponse<PaginatedResult<Order>>> {
    const result = await this.ordersService.findByStoreIdWithCount(storeId, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      sort,
      order,
    });

    return new SuccessResponse('Orders retrieved successfully.', result);
  }

  @Get('statistics')
  async getStatistics(
    @Param('storeId') storeId: string,
  ): Promise<SuccessResponse<any>> {
    const stats = await this.ordersService.getOrderStatistics(storeId);
    return new SuccessResponse('Order statistics retrieved successfully.', stats);
  }

  @Get(':id')
  async findOne(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
  ): Promise<SuccessResponse<Order | null>> {
    const order = await this.ordersService.findOne(id);
    if (!order || order.store_id !== storeId) {
      throw new NotFoundException('Order not found');
    }

    return new SuccessResponse('Order retrieved successfully.', order);
  }

  @Put(':id')
  async update(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
    @Body() updateOrderDto: CreateOrderDto,
  ): Promise<SuccessResponse<Order | null>> {
    const existing = await this.ordersService.findOne(id);
    if (!existing) {
      return new SuccessResponse('Order updated successfully.', null);
    }

    if (existing.store_id !== storeId) {
      throw new NotFoundException('Order not found');
    }

    const order = await this.ordersService.update(id, updateOrderDto);
    return new SuccessResponse('Order updated successfully.', order);
  }

  @Delete(':id')
  async remove(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
  ): Promise<SuccessResponse<null>> {
    const existing = await this.ordersService.findOne(id);
    if (existing) {
      if (existing.store_id !== storeId) {
        throw new NotFoundException('Order not found');
      }
      await this.ordersService.remove(id);
    }
    return new SuccessResponse('Order deleted successfully.', null);
  }
}
