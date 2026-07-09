import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
  Query,
} from '@nestjs/common';
import { HubsService } from './hubs.service';
import { CreateHubDto } from './dto/create-hub.dto';
import { UpdateHubDto } from './dto/update-hub.dto';
import { QueryHubsDto } from './dto/query-hubs.dto';

import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Hub } from './schemas/hub.schema';
import { Filter } from '../../commons/decorators/filter.decorator';

@Controller('hubs')
export class HubsController {
  constructor(private readonly hubsService: HubsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createHubDto: CreateHubDto,
  ): Promise<SuccessResponse<Hub>> {
    const hub = await this.hubsService.create(createHubDto);
    return new SuccessResponse('Hub created successfully', hub);
  }

  @Get()
  async findAll(
    @Query() queryHubsDto: QueryHubsDto,
    @Filter() filter: Record<string, any>,
  ): Promise<SuccessResponse<any>> {
    queryHubsDto.filter = filter;
    const hubs = await this.hubsService.findAll(queryHubsDto);
    return new SuccessResponse('Hubs retrieved successfully', hubs);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Hub>> {
    const hub = await this.hubsService.findOne(id);
    return new SuccessResponse('Hub retrieved successfully', hub);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateHubDto: UpdateHubDto,
  ): Promise<SuccessResponse<Hub>> {
    const hub = await this.hubsService.update(id, updateHubDto);
    return new SuccessResponse('Hub updated successfully', hub);
  }

  @Put(':id')
  async replace(
    @Param('id') id: string,
    @Body() updateHubDto: UpdateHubDto,
  ): Promise<SuccessResponse<Hub>> {
    const hub = await this.hubsService.update(id, updateHubDto);
    return new SuccessResponse('Hub updated successfully', hub);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.hubsService.remove(id);
    return new SuccessResponse('Hub deleted successfully', null);
  }
}
