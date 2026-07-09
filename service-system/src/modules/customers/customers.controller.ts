import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Headers,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { Response } from 'express';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

// Deprecation proxy: redirect all /customers requests to API Gateway which routes to service-booth
@Controller('customers')
export class CustomersController {
  private gatewayBase =
    process.env.API_GATEWAY_URL || 'http://api-gateway:8080';

  @Post()
  @HttpCode(HttpStatus.TEMPORARY_REDIRECT)
  async create(@Body() _dto: CreateCustomerDto, @Res() res: Response) {
    res.setHeader('Deprecation', 'true');
    res.setHeader(
      'Sunset',
      new Date(Date.now() + 90 * 24 * 3600 * 1000).toUTCString(),
    );
    res.redirect(307, `${this.gatewayBase}/customers`);
  }

  @Get()
  async findAll(@Res() res: Response) {
    res.setHeader('Deprecation', 'true');
    res.setHeader(
      'Sunset',
      new Date(Date.now() + 90 * 24 * 3600 * 1000).toUTCString(),
    );
    res.redirect(307, `${this.gatewayBase}/customers`);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Deprecation', 'true');
    res.setHeader(
      'Sunset',
      new Date(Date.now() + 90 * 24 * 3600 * 1000).toUTCString(),
    );
    res.redirect(307, `${this.gatewayBase}/customers/${id}`);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() _dto: UpdateCustomerDto,
    @Res() res: Response,
  ) {
    res.setHeader('Deprecation', 'true');
    res.setHeader(
      'Sunset',
      new Date(Date.now() + 90 * 24 * 3600 * 1000).toUTCString(),
    );
    res.redirect(307, `${this.gatewayBase}/customers/${id}`);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    res.setHeader('Deprecation', 'true');
    res.setHeader(
      'Sunset',
      new Date(Date.now() + 90 * 24 * 3600 * 1000).toUTCString(),
    );
    res.redirect(307, `${this.gatewayBase}/customers/${id}`);
  }
}
