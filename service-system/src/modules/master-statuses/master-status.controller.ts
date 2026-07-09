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
import { MasterStatusService } from './master-status.service';
import { CreateMasterStatusDto } from './dto/create-master-status.dto';
import { UpdateMasterStatusDto } from './dto/update-master-status.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { MasterStatus } from './schemas/master-status.schema';

@Controller('master-statuses')
export class MasterStatusController {
  constructor(private readonly masterStatusService: MasterStatusService) {}

  @Post()
  async create(@Body() createDto: CreateMasterStatusDto) {
    const data = await this.masterStatusService.create(createDto);
    return new SuccessResponse('Master status created successfully', data);
  }

  @Get()
  async findAll(@Query('category') category?: string) {
    const data = await this.masterStatusService.findAll(category);
    return new SuccessResponse('Master statuses retrieved successfully', data);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.masterStatusService.findOne(id);
    return new SuccessResponse('Master status retrieved successfully', data);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateDto: UpdateMasterStatusDto) {
    const data = await this.masterStatusService.update(id, updateDto);
    return new SuccessResponse('Master status updated successfully', data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.masterStatusService.remove(id);
    return new SuccessResponse('Master status deleted successfully', null);
  }
}
