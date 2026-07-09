import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Service } from './schemas/service.schema';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createServiceDto: CreateServiceDto
  ): Promise<SuccessResponse<Service>> {
    const service = await this.servicesService.create(createServiceDto);
    return new SuccessResponse('Service created successfully', service);
  }

  @Get()
  async findAll(): Promise<SuccessResponse<Service[]>> {
    const services = await this.servicesService.findAll();
    return new SuccessResponse('Services retrieved successfully', services);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Service>> {
    const service = await this.servicesService.findOne(id);
    return new SuccessResponse('Service retrieved successfully', service);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateServiceDto: UpdateServiceDto,
  ): Promise<SuccessResponse<Service>> {
    const service = await this.servicesService.update(id, updateServiceDto);
    return new SuccessResponse('Service updated successfully', service);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.servicesService.remove(id);
    return new SuccessResponse('Service deleted successfully', null);
  }
}
