import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { SupplierProductsService } from './supplier-products.service';
import { CreateSupplierProductDto } from './dto/create-supplier-product.dto';
import { UpdateSupplierProductDto } from './dto/update-supplier-product.dto';
import { QuerySupplierProductsDto } from './dto/query-supplier-products.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { SupplierProduct } from './schemas/supplier-product.schema';

@Controller('supplier-products')
export class SupplierProductsController {
  constructor(private readonly service: SupplierProductsService) {}

  @Post()
  async create(@Body() dto: CreateSupplierProductDto): Promise<SuccessResponse<SupplierProduct>> {
    const item = await this.service.create(dto);
    return new SuccessResponse('Supplier product created successfully.', item);
  }

  @Get()
  async findAll(@Query() query: QuerySupplierProductsDto): Promise<SuccessResponse<any>> {
    const items = await this.service.findAll(query);
    return new SuccessResponse('Supplier products retrieved successfully.', items);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<SupplierProduct>> {
    const item = await this.service.findOne(id);
    return new SuccessResponse('Supplier product retrieved successfully.', item);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateSupplierProductDto): Promise<SuccessResponse<SupplierProduct>> {
    const item = await this.service.update(id, dto);
    return new SuccessResponse('Supplier product updated successfully.', item);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.service.remove(id);
    return new SuccessResponse('Supplier product deleted successfully.', null);
  }
}
