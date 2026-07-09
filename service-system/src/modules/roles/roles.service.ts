import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from './schemas/role.schema';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { QueryRolesDto } from './dto/query-roles.dto';
import { HubsService } from '../hubs/hubs.service';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
    private hubsService: HubsService,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    // Check if role already exists
    const existingRole = await this.roleModel.findOne({
      name: createRoleDto.name,
    });
    if (existingRole) {
      throw new ConflictException('Role already exists with this name');
    }

    // Validate hub_id if provided
    if (createRoleDto.hub_id) {
      await this.hubsService.findOne(createRoleDto.hub_id);
    }

    // Check if colorDisplay is unique
    const existingRoleByColor = await this.roleModel.findOne({
      colorDisplay: createRoleDto.colorDisplay,
    });
    if (existingRoleByColor) {
      throw new ConflictException(
        'This color is already in use by another role',
      );
    }

    const createdRole = new this.roleModel(createRoleDto);
    return createdRole.save();
  }

  async findAll(queryDto: QueryRolesDto): Promise<PaginationResponseDto<Role>> {
    const { skip, limit, filter, sortObject, projection, populate } =
      buildQueryOptions<RoleDocument>(this.roleModel, queryDto);

    const query = this.roleModel
      .find(filter as any, projection)
      .populate(populate)
      .populate({ path: 'hub_id', select: '_id name' });

    const [total, data] = await Promise.all([
      this.roleModel.countDocuments(filter as any).exec(),
      query
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    // Transform hub_id object to hub name string
    const transformedData = data.map((role: any) => {
      if (role.hub_id && typeof role.hub_id === 'object') {
        role.hub = role.hub_id.name;
        delete role.hub_id;
      }
      return role;
    });

    return {
      data: transformedData,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleModel
      .findById(id)
      .populate('hub_id', '_id name')
      .exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleModel
      .findOne({ name })
      .populate('hub_id', '_id name')
      .exec();
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    // Check if name is being updated and if it already exists
    if (updateRoleDto.name) {
      const existingRole = await this.roleModel.findOne({
        name: updateRoleDto.name,
        _id: { $ne: id },
      });
      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }
    }

    const existingRole = await this.findOne(id);

    // Validate hub_id if provided
    if (updateRoleDto.hub_id) {
      if (
        existingRole.hub_id &&
        existingRole.hub_id.toString() === updateRoleDto.hub_id
      ) {
        throw new ConflictException(
          'New hub_id must be different from the current one',
        );
      }
      await this.hubsService.findOne(updateRoleDto.hub_id);
    }

    // Check if colorDisplay is being updated and if it already exists
    if (updateRoleDto.colorDisplay) {
      const existingRoleByColor = await this.roleModel.findOne({
        colorDisplay: updateRoleDto.colorDisplay,
        _id: { $ne: id },
      });
      if (existingRoleByColor) {
        throw new ConflictException(
          'This color is already in use by another role',
        );
      }
    }

    const updatedRole = await this.roleModel
      .findByIdAndUpdate(id, updateRoleDto, { new: true })
      .exec();

    if (!updatedRole) {
      throw new NotFoundException('Role not found');
    }

    return updatedRole;
  }

  async remove(id: string): Promise<void> {
    const result = await this.roleModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Role not found');
    }
  }
}
