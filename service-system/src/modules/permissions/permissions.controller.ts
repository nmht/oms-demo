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
  Query,
} from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionsDto } from './dto/query-permissions.dto';

import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Permission } from './schemas/permission.schema';

@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createPermissionDto: CreatePermissionDto,
  ): Promise<SuccessResponse<Permission>> {
    const permission =
      await this.permissionsService.create(createPermissionDto);
    return new SuccessResponse('Permission created successfully', permission);
  }

  @Get()
  async findAll(
    @Query() queryPermissionsDto: QueryPermissionsDto,
  ): Promise<SuccessResponse<any>> {
    const permissions =
      await this.permissionsService.findAll(queryPermissionsDto);
    return new SuccessResponse(
      'Permissions retrieved successfully',
      permissions,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Permission>> {
    const permission = await this.permissionsService.findOne(id);
    return new SuccessResponse('Permission retrieved successfully', permission);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<SuccessResponse<Permission>> {
    const permission = await this.permissionsService.update(
      id,
      updatePermissionDto,
    );
    return new SuccessResponse('Permission updated successfully', permission);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.permissionsService.remove(id);
    return new SuccessResponse('Permission deleted successfully', null);
  }
}
