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
import { PlatformsService } from './platforms.service';
import { CreatePlatformDto } from './dto/create-platform.dto';
import { UpdatePlatformDto } from './dto/update-platform.dto';
import { QueryPlatformsDto } from './dto/query-platforms.dto';

import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Platform } from './schemas/platform.schema';

@Controller('platforms')
export class PlatformsController {
  constructor(private readonly platformsService: PlatformsService) {}

  @Post()
  async create(
    @Body() createPlatformDto: CreatePlatformDto,
  ): Promise<SuccessResponse<Platform>> {
    const platform = await this.platformsService.create(createPlatformDto);
    return new SuccessResponse('Platform created successfully.', platform);
  }

  @Get()
  async findAll(
    @Query() queryPlatformsDto: QueryPlatformsDto,
  ): Promise<SuccessResponse<any>> {
    const platforms = await this.platformsService.findAll(queryPlatformsDto);
    return new SuccessResponse('Platforms retrieved successfully.', platforms);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Platform>> {
    const platform = await this.platformsService.findOne(id);
    return new SuccessResponse('Platform retrieved successfully.', platform);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePlatformDto: UpdatePlatformDto,
  ): Promise<SuccessResponse<Platform>> {
    const platform = await this.platformsService.update(id, updatePlatformDto);
    return new SuccessResponse('Platform updated successfully.', platform);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.platformsService.remove(id);
    return new SuccessResponse('Platform deleted successfully.', null);
  }
}
