import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRole, UserRoleDocument } from './schemas/user-role.schema';
import { CreateUserRoleDto } from './dto/create-user-role.dto';
import { QueryUserRolesDto } from './dto/query-user-roles.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';
import { RolesService } from '../roles/roles.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class UserRolesService {
  constructor(
    @InjectModel(UserRole.name) private userRoleModel: Model<UserRoleDocument>,
    private readonly rolesService: RolesService,
    private readonly usersService: UsersService,
  ) {}

  async create(createUserRoleDto: CreateUserRoleDto): Promise<UserRole> {
    const { user_id, role_id } = createUserRoleDto;

    // 1. Validate that the user and role exist
    await this.usersService.findOne(user_id.toString());
    const role = await this.rolesService.findOne(role_id.toString());

    // 2. Check if the role is associated with a hub
    if (!role.hub_id) {
      throw new BadRequestException(
        'The selected role is not associated with a hub and cannot be assigned.',
      );
    }
    const hub_id = role.hub_id.toString();

    // 3. Prevent duplicate assignments
    const existingAssignment = await this.userRoleModel.findOne({
      user_id,
      role_id,
      hub_id,
    });

    if (existingAssignment) {
      throw new BadRequestException(
        'This role has already been assigned to the user in this hub.',
      );
    }

    // 4. Create and save the new assignment
    const createdUserRole = new this.userRoleModel({
      user_id,
      role_id,
      hub_id,
    });
    return createdUserRole.save();
  }

  async findAll(
    queryDto: QueryUserRolesDto,
  ): Promise<PaginationResponseDto<UserRole>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<UserRoleDocument>(this.userRoleModel, queryDto);

    const [total, data] = await Promise.all([
      this.userRoleModel.countDocuments(filter as any).exec(),
      this.userRoleModel
        .find(filter as any, projection)
        .populate('user_id', 'email')
        .populate('role_id', 'name')
        .populate('hub_id', 'name')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<UserRole | null> {
    return this.userRoleModel.findById(id).exec();
  }

  async findByUserId(userId: string): Promise<UserRole[]> {
    return this.userRoleModel
      .find({ user_id: userId })
      .populate('role_id')
      .exec();
  }

  async remove(id: string): Promise<any> {
    return this.userRoleModel.deleteOne({ _id: id }).exec();
  }
}
