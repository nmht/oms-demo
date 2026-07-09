import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  buildQueryOptions,
  getProjectionAndPopulate,
  transformDocuments,
} from '../../commons/utils';

// import { ServiceBoothClient } from '../../apis/rest/service-booth.client';

import { User, UserDocument } from './schemas/user.schema';
import {
  UserRole,
  UserRoleDocument,
} from '../user-roles/schemas/user-role.schema';
import { Hub, HubDocument } from '../hubs/schemas/hub.schema';
import { UserProfileDto } from './dto/user-profile.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';

import { Store, StoreDocument } from '../stores/schemas/store.schema';
import { Page, PageDocument } from '../pages/schemas/page.schema';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(UserRole.name) private userRoleModel: Model<UserRoleDocument>,
    @InjectModel(Store.name) private storeModel: Model<StoreDocument>,
    @InjectModel(Page.name) private pageModel: Model<PageDocument>,
    @InjectModel(Hub.name) private hubModel: Model<HubDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });
    if (existingUser) {
      throw new ConflictException('User already exists with this email');
    }

    const createdUser = new this.userModel(createUserDto);

    return createdUser.save();
  }

  async findAll(queryDto: QueryUsersDto): Promise<PaginationResponseDto<User>> {
    const {
      skip,
      limit,
      filter,
      sortObject,
      projection,
      populate,
      transformations,
    } = buildQueryOptions<UserDocument>(this.userModel, queryDto);

    const query = this.userModel
      .find(filter as any, projection)
      .populate(populate)
      .populate({ path: 'assigned_stores.store_id', select: 'name' })
      .populate({ path: 'assigned_pages.page_id', select: 'name' });

    const [total, data] = await Promise.all([
      this.userModel.countDocuments(filter as any).exec(),
      query
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const userIds = data.map((user) => user._id);
    const userRolesList = await this.userRoleModel
      .find({ user_id: { $in: userIds } })
      .populate('role_id', 'name')
      .populate('hub_id', 'name')
      .lean()
      .exec();

    const rolesByUserId = userRolesList.reduce(
      (acc, userRole) => {
        const userId = userRole.user_id.toString();
        if (!acc[userId]) {
          acc[userId] = {};
        }
        if (userRole.hub_id && userRole.role_id) {
          acc[userId][(userRole.hub_id as any).name] = (
            userRole.role_id as any
          ).name;
        }
        return acc;
      },
      {} as Record<string, Record<string, string>>,
    );

    const dataWithRoles = data.map((user) => {
      const { assigned_stores, assigned_pages, ...rest } = user as any;
      const stores = (assigned_stores || []).map((s: any) => ({
        store: s.store_id, // populated doc if available
        is_preferred: !!s.is_preferred,
        is_latest_operated: !!s.is_latest_operated,
      }));
      const pages = (assigned_pages || []).map((p: any) => ({
        page: p.page_id, // populated doc if available
        is_preferred: !!p.is_preferred,
        is_latest_operated: !!p.is_latest_operated,
      }));
      return {
        ...rest,
        roles: rolesByUserId[user._id.toString()] || {},
        assigned_stores: stores,
        assigned_pages: pages,
      } as any;
    });

    const transformedData = transformDocuments(
      dataWithRoles,
      transformations,
      projection,
    );
    const totalPages = Math.ceil(total / limit);

    return {
      data: transformedData,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string, fields?: string): Promise<User> {
    const { projection, populate, transformations } =
      getProjectionAndPopulate<UserDocument>(fields);

    const user = await this.userModel
      .findById(id, projection)
      .populate(populate)
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // if (user.chat_source_ids && user.chat_source_ids.length > 0) {
    //   const chatSources = await this.serviceBoothClient.getChatSourcesByIds(
    //     user.chat_source_ids,
    //   );
    //   (user as any).chatSources = chatSources;
    // }

    const transformedUser = transformDocuments(
      user,
      transformations,
      projection,
    );
    return transformedUser as User;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if email is being updated and if it already exists
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userModel.findOne({
        email: updateUserDto.email,
      });
      if (existingUser) {
        throw new ConflictException('Email already in use by another user');
      }
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .populate('role_ids')
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return updatedUser;
  }

  async findProfile(
    id: string,
    hubName?: string,
  ): Promise<Partial<UserProfileDto>> {
    const user = await this.userModel.findById(id).lean().exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const query: any = { user_id: user._id };
    if (hubName) {
      const hub = await this.hubModel
        .findOne({ name: { $regex: `^${hubName}$`, $options: 'i' } })
        .lean()
        .exec();
      if (hub) {
        query.hub_id = hub._id;
      } else {
        this.logger.warn(
          `Hub with name "${hubName}" not found for user ${id}.`,
        );
      }
    }

    const userRole = await this.userRoleModel
      .findOne(query)
      .populate('role_id', '_id name')
      .lean()
      .exec();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { assigned_stores, assigned_pages, role_ids, ...rest } = user as any;

    const userProfile: Partial<UserProfileDto> = {
      ...rest,
      role: userRole ? (userRole as any).role_id : undefined,
    };

    return userProfile;
  }

  async findByEmail(
    email: string,
    hubName?: string,
  ): Promise<Partial<UserProfileDto>> {
    const user = await this.userModel.findOne({ email }).lean().exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const query: any = { user_id: user._id };
    if (hubName) {
      const hub = await this.hubModel
        .findOne({ name: { $regex: `^${hubName}$`, $options: 'i' } })
        .lean()
        .exec();
      if (hub) {
        query.hub_id = hub._id;
      } else {
        this.logger.warn(
          `Hub with name "${hubName}" not found for user ${email}.`,
        );
      }
    }

    const userRole = await this.userRoleModel
      .findOne(query)
      .populate('role_id', '_id name')
      .lean()
      .exec();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { assigned_stores, assigned_pages, role_ids, ...rest } = user as any;

    const userProfile: Partial<UserProfileDto> = {
      ...rest,
      role: userRole ? (userRole as any).role_id : undefined,
    };

    return userProfile;
  }

  async remove(id: string): Promise<void> {
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
    if (!deletedUser) {
      throw new NotFoundException('User not found');
    }

    // Cascade delete user roles
    await this.userRoleModel.deleteMany({ user_id: id }).exec();
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.avatar = avatarUrl;
    return user.save();
  }

  async getInitStore(userId: string): Promise<{
    store: any;
    reason: 'preferred' | 'latest_operated' | 'first';
  } | null> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_stores')
      .lean()
      .exec();

    if (
      !user ||
      !(user as any).assigned_stores ||
      (user as any).assigned_stores.length === 0
    ) {
      return null;
    }

    const assignedStores: any[] = (user as any).assigned_stores;

    const preferred = assignedStores.find((s) => s && s.is_preferred);
    const latestOperated = assignedStores.find(
      (s) => s && s.is_latest_operated,
    );

    const picked = preferred || latestOperated || assignedStores[0];
    if (!picked || !picked.store_id) {
      return null;
    }

    const store = await this.storeModel.findById(picked.store_id).lean().exec();
    if (!store) {
      return null;
    }

    return {
      store: {
        ...store,
        is_preferred: !!picked.is_preferred,
        is_latest_operated: !!picked.is_latest_operated,
      },
      reason: preferred
        ? 'preferred'
        : latestOperated
          ? 'latest_operated'
          : 'first',
    };
  }

  async getAssignedStores(userId: string, fields?: string): Promise<any[]> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_stores')
      .lean()
      .exec();

    const assigned = (user && (user as any).assigned_stores) || [];
    const storeIds = assigned
      .map((s: any) => s && s.store_id)
      .filter(Boolean)
      .map((id: any) => id.toString());

    if (!storeIds.length) {
      return [];
    }

    // Build the projection based on requested fields
    const projection: Record<string, 1> = {};
    if (fields) {
      fields.split(',').forEach((field) => {
        projection[field.trim()] = 1;
      });
    }

    // Fetch full store details
    const stores = await this.storeModel
      .find({ _id: { $in: storeIds } }, projection)
      .lean()
      .exec();

    // If no specific fields requested, include all fields
    if (!fields) {
      return stores;
    }

    // If specific fields requested, ensure consistent return format
    return stores.map((store) => {
      const result: any = { id: store._id };
      if (fields) {
        fields.split(',').forEach((field) => {
          const trimmed = field.trim();
          if (store[trimmed] !== undefined) {
            result[trimmed] = store[trimmed];
          }
        });
      }
      return result;
    });
  }

  async updateAssignedStoreFlags(
    userId: string,
    storeId: string,
    dto: { is_preferred?: boolean; is_latest_operated?: boolean },
  ): Promise<{
    store_id: string;
    is_preferred: boolean;
    is_latest_operated: boolean;
  }> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_stores')
      .lean()
      .exec();
    if (!user) throw new NotFoundException('User not found');

    const assigned: any[] = (user as any).assigned_stores || [];
    const idx = assigned.findIndex(
      (s) => s && s.store_id && s.store_id.toString() === storeId,
    );
    if (idx === -1)
      throw new NotFoundException('Store not assigned to this user');

    const updated = [...assigned];
    const current = { ...updated[idx] };

    if (typeof dto.is_preferred === 'boolean') {
      current.is_preferred = dto.is_preferred;
      if (dto.is_preferred === true) {
        // Unset on others to keep only one preferred
        for (let i = 0; i < updated.length; i++) {
          if (i !== idx) {
            updated[i] = { ...updated[i], is_preferred: false };
          }
        }
      }
    }

    if (typeof dto.is_latest_operated === 'boolean') {
      current.is_latest_operated = dto.is_latest_operated;
      if (dto.is_latest_operated === true) {
        // Unset on others to keep only one latest operated
        for (let i = 0; i < updated.length; i++) {
          if (i !== idx) {
            updated[i] = { ...updated[i], is_latest_operated: false };
          }
        }
      }
    }

    updated[idx] = current;

    await this.userModel.updateOne(
      { _id: userId },
      { $set: { assigned_stores: updated, updatedAt: new Date() } },
    );

    return {
      store_id: current.store_id.toString(),
      is_preferred: !!current.is_preferred,
      is_latest_operated: !!current.is_latest_operated,
    };
  }

  async updateAssignedPageFlags(
    userId: string,
    pageId: string,
    dto: { is_preferred?: boolean; is_latest_operated?: boolean },
  ): Promise<{
    page_id: string;
    is_preferred: boolean;
    is_latest_operated: boolean;
  }> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_pages')
      .lean()
      .exec();
    if (!user) throw new NotFoundException('User not found');

    const assigned: any[] = (user as any).assigned_pages || [];
    const idx = assigned.findIndex(
      (p) => p && p.page_id && p.page_id.toString() === pageId,
    );
    if (idx === -1)
      throw new NotFoundException('Page not assigned to this user');

    const updated = [...assigned];
    const current = { ...updated[idx] };

    if (typeof dto.is_preferred === 'boolean') {
      current.is_preferred = dto.is_preferred;
      if (dto.is_preferred === true) {
        // Unset on others to keep only one preferred
        for (let i = 0; i < updated.length; i++) {
          if (i !== idx) {
            updated[i] = { ...updated[i], is_preferred: false };
          }
        }
      }
    }

    if (typeof dto.is_latest_operated === 'boolean') {
      current.is_latest_operated = dto.is_latest_operated;
      if (dto.is_latest_operated === true) {
        // Unset on others to keep only one latest operated
        for (let i = 0; i < updated.length; i++) {
          if (i !== idx) {
            updated[i] = { ...updated[i], is_latest_operated: false };
          }
        }
      }
    }

    updated[idx] = current;

    await this.userModel.updateOne(
      { _id: userId },
      { $set: { assigned_pages: updated, updatedAt: new Date() } },
    );

    return {
      page_id: current.page_id.toString(),
      is_preferred: !!current.is_preferred,
      is_latest_operated: !!current.is_latest_operated,
    };
  }
  async getInitPage(userId: string): Promise<{
    page: any;
    reason: 'preferred' | 'latest_operated' | 'first';
  } | null> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_pages')
      .lean()
      .exec();

    if (
      !user ||
      !(user as any).assigned_pages ||
      !(user as any).assigned_pages.length
    )
      return null;

    const assignedPages: any[] = (user as any).assigned_pages;

    const preferred = assignedPages.find((p) => p && p.is_preferred);
    const latestOperated = assignedPages.find((p) => p && p.is_latest_operated);

    const picked = preferred || latestOperated || assignedPages[0];
    if (!picked || !picked.page_id) {
      return null;
    }

    const page = await this.pageModel.findById(picked.page_id).lean().exec();
    if (!page) return null;

    return {
      page: {
        ...page,
        is_preferred: !!picked.is_preferred,
        is_latest_operated: !!picked.is_latest_operated,
      },
      reason: preferred
        ? 'preferred'
        : latestOperated
          ? 'latest_operated'
          : 'first',
    };
  }

  async getAssignedPages(userId: string, fields?: string): Promise<any[]> {
    const user = await this.userModel
      .findById(userId)
      .select('assigned_pages')
      .lean()
      .exec();

    if (!user) throw new NotFoundException('User not found');

    const assignedPages: any[] = (user as any).assigned_pages || [];
    if (!assignedPages.length) return [];

    const pageIds = assignedPages
      .map((p) => (p && p.page_id ? p.page_id.toString() : null))
      .filter(Boolean);

    if (!pageIds.length) return [];

    const pageDocs = await this.pageModel
      .find({ _id: { $in: pageIds } })
      .select(fields || '')
      .lean()
      .exec();

    const pageById = new Map(pageDocs.map((p: any) => [p._id.toString(), p]));

    return assignedPages
      .map((p) => {
        const id = p?.page_id?.toString();
        if (!id) return null;
        const page = pageById.get(id);
        if (!page) return null;
        return {
          page,
          is_preferred: !!p.is_preferred,
          is_latest_operated: !!p.is_latest_operated,
        };
      })
      .filter(Boolean);
  }
}
