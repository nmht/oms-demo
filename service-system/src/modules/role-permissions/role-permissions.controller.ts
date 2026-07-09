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
import { RolePermissionsService } from './role-permissions.service';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { AssignPermissionsToRoleDto } from './dto/assign-permissions-to-role.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('role-permissions')
export class RolePermissionsController {
  constructor(
    private readonly rolePermissionsService: RolePermissionsService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createRolePermissionDto: CreateRolePermissionDto
  ): Promise<SuccessResponse<any>> {
    const rolePermission = await this.rolePermissionsService.create(
      createRolePermissionDto,
    );
    return new SuccessResponse('Role-permission relationship created successfully', rolePermission);
  }

  @Post('assign')
  @HttpCode(HttpStatus.CREATED)
  async assignPermissionsToRole(
    @Body() assignDto: AssignPermissionsToRoleDto
  ): Promise<SuccessResponse<any>> {
    const rolePermissions = await this.rolePermissionsService.assignPermissionsToRole(assignDto);
    return new SuccessResponse('Permissions assigned to role successfully', rolePermissions);
  }

  @Get()
  async findAll(
    @Query('role_id') roleId?: string,
    @Query('permission_id') permissionId?: string,
  ): Promise<SuccessResponse<any>> {
    let rolePermissions;
    if (roleId) {
      rolePermissions = await this.rolePermissionsService.findByRole(roleId);
    } else if (permissionId) {
      rolePermissions = await this.rolePermissionsService.findByPermission(permissionId);
    } else {
      rolePermissions = await this.rolePermissionsService.findAll();
    }
    return new SuccessResponse('Role-permission relationships retrieved successfully', rolePermissions);
  }

  @Get('by-role/:roleId')
  async findByRole(@Param('roleId') roleId: string): Promise<SuccessResponse<any>> {
    const rolePermissions = await this.rolePermissionsService.findByRole(roleId);
    return new SuccessResponse('Role permissions retrieved successfully', rolePermissions);
  }

  @Get('by-permission/:permissionId')
  async findByPermission(@Param('permissionId') permissionId: string): Promise<SuccessResponse<any>> {
    const rolePermissions = await this.rolePermissionsService.findByPermission(permissionId);
    return new SuccessResponse('Permission roles retrieved successfully', rolePermissions);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<any>> {
    const rolePermission = await this.rolePermissionsService.findOne(id);
    return new SuccessResponse('Role-permission relationship retrieved successfully', rolePermission);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateRolePermissionDto: UpdateRolePermissionDto,
  ): Promise<SuccessResponse<any>> {
    const rolePermission = await this.rolePermissionsService.update(
      id,
      updateRolePermissionDto,
    );
    return new SuccessResponse('Role-permission relationship updated successfully', rolePermission);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.rolePermissionsService.remove(id);
    return new SuccessResponse('Role-permission relationship deleted successfully', null);
  }

  @Delete('by-role/:roleId')
  async removeAllByRole(@Param('roleId') roleId: string): Promise<SuccessResponse<null>> {
    await this.rolePermissionsService.removeAllByRole(roleId);
    return new SuccessResponse('All permissions removed from role successfully', null);
  }

  @Delete('by-permission/:permissionId')
  async removeAllByPermission(@Param('permissionId') permissionId: string): Promise<SuccessResponse<null>> {
    await this.rolePermissionsService.removeAllByPermission(permissionId);
    return new SuccessResponse('Permission removed from all roles successfully', null);
  }

  @Delete('role/:roleId/permission/:permissionId')
  async removeByRoleAndPermission(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ): Promise<SuccessResponse<null>> {
    await this.rolePermissionsService.removeByRoleAndPermission(
      roleId,
      permissionId,
    );
    return new SuccessResponse('Role-permission relationship removed successfully', null);
  }
}
