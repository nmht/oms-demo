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
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRolesDto } from './dto/query-roles.dto';

import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Role } from './schemas/role.schema';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<SuccessResponse<Role>> {
    const role = await this.rolesService.create(createRoleDto);
    return new SuccessResponse('Role created successfully', role);
  }

  @Get()
  async findAll(
    @Query() queryRolesDto: QueryRolesDto,
  ): Promise<SuccessResponse<any>> {
    const roles = await this.rolesService.findAll(queryRolesDto);
    return new SuccessResponse('Roles retrieved successfully', roles);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Role>> {
    const role = await this.rolesService.findOne(id);
    return new SuccessResponse('Role retrieved successfully', role);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<SuccessResponse<Role>> {
    const role = await this.rolesService.update(id, updateRoleDto);
    return new SuccessResponse('Role updated successfully', role);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.rolesService.remove(id);
    return new SuccessResponse('Role deleted successfully', null);
  }
}
