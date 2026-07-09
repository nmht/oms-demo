import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Platform, PlatformDocument } from './schemas/platform.schema';
import { CreatePlatformDto } from './dto/create-platform.dto';
import { UpdatePlatformDto } from './dto/update-platform.dto';
import { QueryPlatformsDto } from './dto/query-platforms.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class PlatformsService {
  constructor(
    @InjectModel(Platform.name) private platformModel: Model<PlatformDocument>,
  ) {}

  async create(createPlatformDto: CreatePlatformDto): Promise<Platform> {
    const existingPlatform = await this.platformModel.findOne({
      name: createPlatformDto.name,
    });
    if (existingPlatform) {
      throw new ConflictException('Platform already exists with this name');
    }
    const createdPlatform = new this.platformModel(createPlatformDto);
    return createdPlatform.save();
  }

  async findAll(
    queryDto: QueryPlatformsDto,
  ): Promise<PaginationResponseDto<Platform>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<PlatformDocument>(this.platformModel, queryDto);

    // If specific IDs are requested, add an $in filter on _id
    if (queryDto.ids) {
      const idList = queryDto.ids.split(',').map((id) => id.trim()).filter(Boolean);
      if (idList.length > 0) {
        (filter as any)['_id'] = { $in: idList };
      }
    }

    const [total, data] = await Promise.all([
      this.platformModel.countDocuments(filter as any).exec(),
      this.platformModel
        .find(filter as any, projection)
        .populate('type_id', 'name')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    // Transform data to include type name as 'type' property and remove type_id
    const transformedData = data.map((platform: any) => {
      const { type_id, ...rest } = platform;
      return {
        ...rest,
        type: type_id?.name || null,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: transformedData as any,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Platform> {
    const platform = await this.platformModel.findById(id).exec();
    if (!platform) {
      throw new NotFoundException(`Platform with ID ${id} not found`);
    }
    return platform;
  }

  async update(
    id: string,
    updatePlatformDto: UpdatePlatformDto,
  ): Promise<Platform> {
    if (updatePlatformDto.name) {
      const existingPlatform = await this.platformModel.findOne({
        name: updatePlatformDto.name,
        _id: { $ne: id },
      });
      if (existingPlatform) {
        throw new ConflictException('Platform name already exists');
      }
    }
    const updatedPlatform = await this.platformModel
      .findByIdAndUpdate(id, updatePlatformDto, { new: true })
      .exec();

    if (!updatedPlatform) {
      throw new NotFoundException(`Platform with ID ${id} not found`);
    }
    return updatedPlatform;
  }

  async remove(id: string): Promise<void> {
    const result = await this.platformModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Platform with ID ${id} not found`);
    }
  }

  async updateLogo(
    platformId: string,
    logoUrl: string,
  ): Promise<Platform | null> {
    const updatedPlatform = await this.platformModel
      .findByIdAndUpdate(platformId, { logo: logoUrl }, { new: true })
      .exec();

    if (!updatedPlatform) {
      // We don't throw an error here because the media service doesn't need to know
      // if the platform was found or not. We can log this for monitoring.
      console.log(`Platform with ID ${platformId} not found for logo update.`);
    }
    return updatedPlatform;
  }
}
