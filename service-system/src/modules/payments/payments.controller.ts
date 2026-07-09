import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentMethodDto, UpdatePaymentMethodDto } from './dto/payment.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  async create(@Body() createPaymentMethodDto: CreatePaymentMethodDto) {
    const result = await this.paymentsService.create(createPaymentMethodDto);
    return new SuccessResponse('Payment Method created successfully', result);
  }

  @Get()
  async findAll(@Query() query: any) {
    const pms = await this.paymentsService.findAll(query);
    return new SuccessResponse('Payment Methods retrieved successfully', pms);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.paymentsService.findOne(id);
    return new SuccessResponse('Payment Method retrieved successfully', result);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updatePaymentMethodDto: UpdatePaymentMethodDto) {
    const result = await this.paymentsService.update(id, updatePaymentMethodDto);
    return new SuccessResponse('Payment Method updated successfully', result);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.paymentsService.remove(id);
    return new SuccessResponse('Payment Method deleted successfully', null);
  }
}
