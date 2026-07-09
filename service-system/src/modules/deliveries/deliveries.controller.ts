import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto, UpdateDeliveryDto } from './dto/delivery.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post()
  async create(@Body() createDeliveryDto: CreateDeliveryDto) {
    const result = await this.deliveriesService.create(createDeliveryDto);
    return new SuccessResponse('Delivery created successfully', result);
  }

  @Get()
  async findAll(@Query() query: any) {
    const stores = await this.deliveriesService.findAll(query);
    return new SuccessResponse('Deliveries retrieved successfully', stores);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.deliveriesService.findOne(id);
    return new SuccessResponse('Delivery retrieved successfully', result);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDeliveryDto: UpdateDeliveryDto) {
    const result = await this.deliveriesService.update(id, updateDeliveryDto);
    return new SuccessResponse('Delivery updated successfully', result);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.deliveriesService.remove(id);
    return new SuccessResponse('Delivery deleted successfully', null);
  }
}
