import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { PlatformTypesService } from './platform-types.service';
import { CreatePlatformTypeDto } from './dto/create-platform-type.dto';
import { UpdatePlatformTypeDto } from './dto/update-platform-type.dto';
import { QueryPlatformTypesDto } from './dto/query-platform-types.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { PlatformType } from './schemas/platform-type.schema';

@Controller('platform-types')
export class PlatformTypesController {
  constructor(private readonly platformTypesService: PlatformTypesService) {}

  @Post()
  async create(
    @Body() createPlatformTypeDto: CreatePlatformTypeDto,
  ): Promise<SuccessResponse<PlatformType>> {
    const platformType = await this.platformTypesService.create(
      createPlatformTypeDto,
    );
    return new SuccessResponse(
      'Platform type created successfully.',
      platformType,
    );
  }

  @Get()
  async findAll(
    @Query() queryPlatformTypesDto: QueryPlatformTypesDto,
  ): Promise<SuccessResponse<any>> {
    const platformTypes = await this.platformTypesService.findAll(
      queryPlatformTypesDto,
    );
    return new SuccessResponse(
      'Platform types retrieved successfully.',
      platformTypes,
    );
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponse<PlatformType>> {
    const platformType = await this.platformTypesService.findOne(id);
    if (!platformType) {
      throw new NotFoundException(`Platform type with ID ${id} not found`);
    }
    return new SuccessResponse(
      'Platform type retrieved successfully.',
      platformType,
    );
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePlatformTypeDto: UpdatePlatformTypeDto,
  ): Promise<SuccessResponse<PlatformType>> {
    const platformType = await this.platformTypesService.update(
      id,
      updatePlatformTypeDto,
    );
    return new SuccessResponse(
      'Platform type updated successfully.',
      platformType,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    const platformType = await this.platformTypesService.remove(id);
    if (!platformType) {
      throw new NotFoundException(`Platform type with ID ${id} not found`);
    }
    return new SuccessResponse('Platform type deleted successfully.', null);
  }
}
