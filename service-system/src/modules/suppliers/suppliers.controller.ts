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
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { QuerySuppliersDto } from './dto/query-suppliers.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Supplier } from './schemas/supplier.schema';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  async create(
    @Body() createSupplierDto: CreateSupplierDto,
  ): Promise<SuccessResponse<Supplier>> {
    const supplier = await this.suppliersService.create(createSupplierDto);
    return new SuccessResponse('Supplier created successfully.', supplier);
  }

  @Get()
  async findAll(
    @Query() querySuppliersDto: QuerySuppliersDto,
  ): Promise<SuccessResponse<any>> {
    const suppliers = await this.suppliersService.findAll(querySuppliersDto);
    return new SuccessResponse('Suppliers retrieved successfully.', suppliers);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponse<Supplier>> {
    const supplier = await this.suppliersService.findOne(id);
    return new SuccessResponse('Supplier retrieved successfully.', supplier);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ): Promise<SuccessResponse<Supplier>> {
    const supplier = await this.suppliersService.update(id, updateSupplierDto);
    return new SuccessResponse('Supplier updated successfully.', supplier);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
  ): Promise<SuccessResponse<null>> {
    await this.suppliersService.remove(id);
    return new SuccessResponse('Supplier deleted successfully.', null);
  }
}
