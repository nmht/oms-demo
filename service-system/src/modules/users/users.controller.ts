import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpStatus,
  HttpCode,
  Query,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';

import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { User } from './schemas/user.schema';
import { UserProfileDto } from './dto/user-profile.dto';

import { UserSelfOrAdminGuard } from '../../auth/user-self-or-admin.guard';

import { UpdateAssignedStoreFlagsDto } from './dto/update-assigned-store-flags.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<SuccessResponse<User>> {
    const user = await this.usersService.create(createUserDto);
    return new SuccessResponse('User created successfully', user);
  }

  @Get()
  async findAll(
    @Query() query: QueryUsersDto,
  ): Promise<SuccessResponse<PaginationResponseDto<User>>> {
    const users = await this.usersService.findAll(query);
    return new SuccessResponse('Users retrieved successfully', users);
  }

  @Get(':id')
  @UseGuards(UserSelfOrAdminGuard)
  async findOne(
    @Param('id') id: string,
    @Query('fields') fields: string,
  ): Promise<SuccessResponse<User>> {
    const user = await this.usersService.findOne(id, fields);
    return new SuccessResponse('User retrieved successfully', user);
  }

  @Patch(':id')
  @UseGuards(UserSelfOrAdminGuard)
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<SuccessResponse<User>> {
    const user = await this.usersService.update(id, updateUserDto);
    return new SuccessResponse('User updated successfully', user);
  }

  @Delete(':id')
  @UseGuards(UserSelfOrAdminGuard)
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.usersService.remove(id);
    return new SuccessResponse('User deleted successfully', null);
  }

  @Get('me/profile')
  async findMyProfile(
    @Headers('x-user-id') userId: string,
    @Query('from') hubName: string,
  ): Promise<SuccessResponse<Partial<UserProfileDto>>> {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const userProfile = await this.usersService.findProfile(userId, hubName);
    return new SuccessResponse(
      'User profile retrieved successfully',
      userProfile,
    );
  }

  @Get('me/assigned-stores')
  async getMyAssignedStores(
    @Headers('x-user-id') userId: string,
    @Query('fields') fields?: string,
  ): Promise<SuccessResponse<any[]>> {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const stores = await this.usersService.getAssignedStores(userId, fields);
    return new SuccessResponse(
      'Assigned stores retrieved successfully',
      stores,
    );
  }

  @Get('me/init-store')
  async getMyInitStore(
    @Headers('x-user-id') userId: string,
  ): Promise<SuccessResponse<any>> {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const result = await this.usersService.getInitStore(userId);
    return new SuccessResponse('Init store retrieved successfully', result);
  }

  @Get('me/assigned-pages')
  async getMyAssignedPages(
    @Headers('x-user-id') userId: string,
    @Query('fields') fields?: string,
  ): Promise<SuccessResponse<any[]>> {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const pages = await this.usersService.getAssignedPages(userId, fields);
    return new SuccessResponse('Assigned pages retrieved successfully', pages);
  }

  @Get('me/init-page')
  async getMyInitPage(
    @Headers('x-user-id') userId: string,
  ): Promise<SuccessResponse<any>> {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const result = await this.usersService.getInitPage(userId);
    return new SuccessResponse('Init page retrieved successfully', result);
  }

  @Patch('me/assigned-stores/:storeId/flags')
  async updateMyAssignedStoreFlags(
    @Headers('x-user-id') userId: string,
    @Param('storeId') storeId: string,
    @Body() body: UpdateAssignedStoreFlagsDto,
  ): Promise<
    SuccessResponse<{
      store_id: string;
      is_preferred: boolean;
      is_latest_operated: boolean;
    }>
  > {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const result = await this.usersService.updateAssignedStoreFlags(
      userId,
      storeId,
      body,
    );
    return new SuccessResponse('Assigned store flags updated', result);
  }

  @Patch('me/assigned-pages/:pageId/flags')
  async updateMyAssignedPageFlags(
    @Headers('x-user-id') userId: string,
    @Param('pageId') pageId: string,
    @Body() body: UpdateAssignedStoreFlagsDto,
  ): Promise<
    SuccessResponse<{
      page_id: string;
      is_preferred: boolean;
      is_latest_operated: boolean;
    }>
  > {
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }
    const result = await this.usersService.updateAssignedPageFlags(
      userId,
      pageId,
      body,
    );
    return new SuccessResponse('Assigned page flags updated', result);
  }
}
