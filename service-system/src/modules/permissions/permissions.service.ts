import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission, PermissionDocument } from './schemas/permission.schema';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { QueryPermissionsDto } from './dto/query-permissions.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectModel(Permission.name)
    private permissionModel: Model<PermissionDocument>,
  ) {}

  async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
    // Check if permission already exists
    const existingPermission = await this.permissionModel.findOne({
      name: createPermissionDto.name,
    });
    if (existingPermission) {
      throw new ConflictException('Permission already exists with this name');
    }

    const createdPermission = new this.permissionModel(createPermissionDto);
    return createdPermission.save();
  }

  async findAll(
    queryDto: QueryPermissionsDto,
  ): Promise<PaginationResponseDto<Permission>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<PermissionDocument>(this.permissionModel, queryDto);

    const [total, data] = await Promise.all([
      this.permissionModel.countDocuments(filter as any).exec(),
      this.permissionModel
        .find(filter as any, projection)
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

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionModel.findById(id).exec();
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }
    return permission;
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.permissionModel.findOne({ name }).exec();
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<Permission> {
    // Check if name is being updated and if it already exists
    if (updatePermissionDto.name) {
      const existingPermission = await this.permissionModel.findOne({
        name: updatePermissionDto.name,
        _id: { $ne: id },
      });
      if (existingPermission) {
        throw new ConflictException('Permission name already exists');
      }
    }

    const updatedPermission = await this.permissionModel
      .findByIdAndUpdate(id, updatePermissionDto, { new: true })
      .exec();

    if (!updatedPermission) {
      throw new NotFoundException('Permission not found');
    }

    return updatedPermission;
  }

  async remove(id: string): Promise<void> {
    const result = await this.permissionModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Permission not found');
    }
  }
}
