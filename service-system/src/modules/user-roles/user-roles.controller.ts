import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { UserRolesService } from './user-roles.service';
import { CreateUserRoleDto } from './dto/create-user-role.dto';
import { QueryUserRolesDto } from './dto/query-user-roles.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { UserRole } from './schemas/user-role.schema';

@Controller('user-roles')
export class UserRolesController {
  constructor(private readonly userRolesService: UserRolesService) {}

  @Post()
  async create(
    @Body() createUserRoleDto: CreateUserRoleDto,
  ): Promise<SuccessResponse<UserRole>> {
    const userRole = await this.userRolesService.create(createUserRoleDto);
    return new SuccessResponse('User role created successfully.', userRole);
  }

  @Get()
  async findAll(
    @Query() queryUserRolesDto: QueryUserRolesDto,
  ): Promise<SuccessResponse<any>> {
    const q: any = { ...queryUserRolesDto };
    if (q.user_id) {
      q.filter = { ...(q.filter || {}), user_id: q.user_id };
    }
    const userRoles = await this.userRolesService.findAll(q);
    return new SuccessResponse('User roles retrieved successfully.', userRoles);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<UserRole>> {
    const userRole = await this.userRolesService.findOne(id);
    if (!userRole) {
      throw new NotFoundException('User role not found');
    }
    return new SuccessResponse('User role retrieved successfully.', userRole);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.userRolesService.remove(id);
    return new SuccessResponse('User role deleted successfully.', null);
  }
}
