import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RolePermission,
  RolePermissionDocument,
} from './schemas/role-permission.schema';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { AssignPermissionsToRoleDto } from './dto/assign-permissions-to-role.dto';

@Injectable()
export class RolePermissionsService {
  constructor(
    @InjectModel(RolePermission.name)
    private rolePermissionModel: Model<RolePermissionDocument>,
  ) {}

  async create(
    createRolePermissionDto: CreateRolePermissionDto,
  ): Promise<RolePermission> {
    // Check if role-permission relationship already exists
    const existingRolePermission = await this.rolePermissionModel.findOne({
      role_id: createRolePermissionDto.role_id,
      permission_id: createRolePermissionDto.permission_id,
    });

    if (existingRolePermission) {
      throw new ConflictException(
        'Role-permission relationship already exists',
      );
    }

    const createdRolePermission = new this.rolePermissionModel(
      createRolePermissionDto,
    );
    return createdRolePermission.save();
  }

  async assignPermissionsToRole(
    assignDto: AssignPermissionsToRoleDto,
  ): Promise<RolePermission[]> {
    const { role_id, permission_ids, created_by } = assignDto;
    const results: RolePermission[] = [];

    // Remove existing permissions for this role
    await this.rolePermissionModel.deleteMany({ role_id });

    // Add new permissions
    for (const permission_id of permission_ids) {
      try {
        const rolePermission = await this.create({
          role_id,
          permission_id,
          created_by,
        });
        results.push(rolePermission);
      } catch (error) {
        // Skip if already exists (shouldn't happen due to deleteMany above, but safety check)
        if (!(error instanceof ConflictException)) {
          throw error;
        }
      }
    }

    return results;
  }

  async findAll(): Promise<RolePermission[]> {
    return (
      this.rolePermissionModel
        .find()
        .populate('role_id')
        .populate('permission_id')
        // .populate('created_by')
        // .populate('modified_by')
        .sort({ createdAt: -1 })
        .exec()
    );
  }

  async findByRole(roleId: string): Promise<RolePermission[]> {
    return (
      this.rolePermissionModel
        .find({ role_id: roleId })
        // .populate('role_id')
        // .populate('permission_id')
        // .populate('created_by')
        // .populate('modified_by')
        .sort({ createdAt: -1 })
        .exec()
    );
  }

  async findByPermission(permissionId: string): Promise<RolePermission[]> {
    return this.rolePermissionModel
      .find({ permission_id: permissionId })
      .populate('role_id')
      .populate('permission_id')
      .populate('created_by')
      .populate('modified_by')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<RolePermission> {
    const rolePermission = await this.rolePermissionModel
      .findById(id)
      .populate('role_id')
      .populate('permission_id')
      .populate('created_by')
      .populate('modified_by')
      .exec();

    if (!rolePermission) {
      throw new NotFoundException('Role-permission relationship not found');
    }

    return rolePermission;
  }

  async update(
    id: string,
    updateRolePermissionDto: UpdateRolePermissionDto,
  ): Promise<RolePermission> {
    const rolePermission = await this.rolePermissionModel.findById(id);
    if (!rolePermission) {
      throw new NotFoundException('Role-permission relationship not found');
    }

    // Check if the new role-permission combination already exists (if being updated)
    if (
      updateRolePermissionDto.role_id ||
      updateRolePermissionDto.permission_id
    ) {
      const newRoleId =
        updateRolePermissionDto.role_id || rolePermission.role_id;
      const newPermissionId =
        updateRolePermissionDto.permission_id || rolePermission.permission_id;

      const existingRolePermission = await this.rolePermissionModel.findOne({
        role_id: newRoleId,
        permission_id: newPermissionId,
        _id: { $ne: id }, // Exclude current document
      });

      if (existingRolePermission) {
        throw new ConflictException(
          'Role-permission relationship already exists',
        );
      }
    }

    const updatedRolePermission = await this.rolePermissionModel
      .findByIdAndUpdate(
        id,
        { ...updateRolePermissionDto, updatedAt: new Date() },
        { new: true },
      )
      .populate('role_id')
      .populate('permission_id')
      .populate('created_by')
      .populate('modified_by')
      .exec();

    if (!updatedRolePermission) {
      throw new NotFoundException('Role-permission relationship not found');
    }

    return updatedRolePermission;
  }

  async remove(id: string): Promise<void> {
    const result = await this.rolePermissionModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Role-permission relationship not found');
    }
  }

  async removeByRoleAndPermission(
    roleId: string,
    permissionId: string,
  ): Promise<void> {
    const result = await this.rolePermissionModel
      .findOneAndDelete({
        role_id: roleId,
        permission_id: permissionId,
      })
      .exec();

    if (!result) {
      throw new NotFoundException('Role-permission relationship not found');
    }
  }

  async removeAllByRole(roleId: string): Promise<void> {
    await this.rolePermissionModel.deleteMany({ role_id: roleId }).exec();
  }

  async removeAllByPermission(permissionId: string): Promise<void> {
    await this.rolePermissionModel
      .deleteMany({ permission_id: permissionId })
      .exec();
  }
}
