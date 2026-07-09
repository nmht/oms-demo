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
  BadRequestException,
  Query,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { RbacService } from './rbac.service';

import { SuccessResponse } from '../commons/dto/api-response.dto';
import { Role } from '../modules/roles/schemas/role.schema';
import { Permission } from '../modules/permissions/schemas/permission.schema';
import { QueryRolesDto } from '../modules/roles/dto/query-roles.dto';
import { Filter } from '../commons/decorators/filter.decorator';

@Controller('rbac')
export class RbacController {
  constructor(private readonly rbacService: RbacService) { }

  // ==================== ROLE MANAGEMENT ====================

  @Get('roles')
  async getAllRoles(
    @Query() queryRolesDto: QueryRolesDto,
    @Filter() filter: Record<string, any>,
  ): Promise<SuccessResponse<any>> {
    queryRolesDto.filter = filter;
    const roles = await this.rbacService.getAllRoles(queryRolesDto);
    return new SuccessResponse('Roles retrieved successfully', roles);
  }

  @Get('roles/:id')
  async getRoleById(@Param('id') id: string): Promise<SuccessResponse<Role>> {
    const role = await this.rbacService.getRoleById(id);
    return new SuccessResponse('Role retrieved successfully', role);
  }

  @Post('roles')
  @HttpCode(HttpStatus.CREATED)
  async createRole(@Body() roleData: any): Promise<SuccessResponse<Role>> {
    const role = await this.rbacService.createRole(roleData);
    return new SuccessResponse('Role created successfully', role);
  }

  @Patch('roles/:id')
  async updateRole(
    @Param('id') id: string,
    @Body() roleData: any,
  ): Promise<SuccessResponse<Role>> {
    const role = await this.rbacService.updateRole(id, roleData);
    return new SuccessResponse('Role updated successfully', role);
  }

  @Delete('roles/:id')
  async deleteRole(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.rbacService.deleteRole(id);
    return new SuccessResponse('Role deleted successfully', null);
  }

  // ==================== PERMISSION MANAGEMENT ====================

  @Get('permissions')
  async getAllPermissions(): Promise<SuccessResponse<any>> {
    const permissions = await this.rbacService.getAllPermissions();
    return new SuccessResponse(
      'Permissions retrieved successfully',
      permissions,
    );
  }

  @Get('permissions/:id')
  async getPermissionById(
    @Param('id') id: string,
  ): Promise<SuccessResponse<Permission>> {
    const permission = await this.rbacService.getPermissionById(id);
    return new SuccessResponse('Permission retrieved successfully', permission);
  }

  @Post('permissions')
  @HttpCode(HttpStatus.CREATED)
  async createPermission(
    @Body() permissionData: any,
  ): Promise<SuccessResponse<Permission>> {
    const permission = await this.rbacService.createPermission(permissionData);
    return new SuccessResponse('Permission created successfully', permission);
  }

  @Patch('permissions/:id')
  async updatePermission(
    @Param('id') id: string,
    @Body() permissionData: any,
  ): Promise<SuccessResponse<Permission>> {
    const permission = await this.rbacService.updatePermission(
      id,
      permissionData,
    );
    return new SuccessResponse('Permission updated successfully', permission);
  }

  @Delete('permissions/:id')
  async deletePermission(
    @Param('id') id: string,
  ): Promise<SuccessResponse<null>> {
    await this.rbacService.deletePermission(id);
    return new SuccessResponse('Permission deleted successfully', null);
  }

  // ==================== USER ROLE MANAGEMENT ====================

  // @Post('users/:userId/roles/:roleId')
  // async assignRoleToUser(
  //   @Param('userId') userId: string,
  //   @Param('roleId') roleId: string,
  // ): Promise<SuccessResponse<User>> {
  //   const user = await this.rbacService.assignRoleToUser(userId, roleId);
  //   return new SuccessResponse('Role assigned successfully', user);
  // }

  // @Delete('users/:userId/roles/:roleId')
  // async removeRoleFromUser(
  //   @Param('userId') userId: string,
  //   @Param('roleId') roleId: string,
  // ): Promise<SuccessResponse<User>> {
  //   const user = await this.rbacService.removeRoleFromUser(userId, roleId);
  //   return new SuccessResponse('Role removed successfully', user);
  // }

  @Get('me/permissions')
  async getMyPermissions(
    @Headers('x-user-id') userId: string,
  ): Promise<SuccessResponse<string[]>> {
    console.log('Request me permissions');
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const permissions = await this.rbacService.getUserPermissions(userId);
    console.log('Permission from controller: ', permissions);
    return new SuccessResponse(
      'User permissions retrieved successfully',
      permissions,
    );
  }

  // ==================== ACCESS EVALUATION ====================

  @Post('evaluate-access')
  async evaluateAccess(
    @Body()
    body: {
      userId: string;
      resource: string;
      action: string;
      context?: any;
    },
  ): Promise<SuccessResponse<{ hasPermission: boolean; message: string }>> {
    const { userId, resource, action } = body;
    if (!userId || !resource || !action) {
      throw new BadRequestException(
        'Missing required fields: userId, resource, and action are required',
      );
    }
    const hasPermission = await this.rbacService.hasPermission(userId, action);
    const result = {
      hasPermission,
      message: hasPermission ? 'Permission granted' : 'Permission denied',
    };
    return new SuccessResponse('Access evaluation completed', result);
  }
}
