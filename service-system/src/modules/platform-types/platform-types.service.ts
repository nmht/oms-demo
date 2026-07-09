import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreatePlatformTypeDto } from './dto/create-platform-type.dto';
import { UpdatePlatformTypeDto } from './dto/update-platform-type.dto';
import { QueryPlatformTypesDto } from './dto/query-platform-types.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';
import {
  PlatformType,
  PlatformTypeDocument,
} from './schemas/platform-type.schema';

@Injectable()
export class PlatformTypesService {
  constructor(
    @InjectModel(PlatformType.name)
    private platformTypeModel: Model<PlatformTypeDocument>,
  ) {}

  async create(
    createPlatformTypeDto: CreatePlatformTypeDto,
  ): Promise<PlatformType> {
    const { name, colorDisplay } = createPlatformTypeDto;

    const existingByName = await this.platformTypeModel
      .findOne({ name })
      .exec();
    if (existingByName) {
      throw new ConflictException(
        `Platform type with name '${name}' already exists.`,
      );
    }

    const existingByColor = await this.platformTypeModel
      .findOne({ colorDisplay })
      .exec();
    if (existingByColor) {
      throw new ConflictException(
        `Color '${colorDisplay}' is already in use by another platform type.`,
      );
    }

    const createdPlatformType = new this.platformTypeModel(
      createPlatformTypeDto,
    );
    return createdPlatformType.save();
  }

  async findAll(
    queryDto: QueryPlatformTypesDto,
  ): Promise<PaginationResponseDto<PlatformType>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<PlatformTypeDocument>(this.platformTypeModel, queryDto);

    const [total, data] = await Promise.all([
      this.platformTypeModel.countDocuments(filter as any).exec(),
      this.platformTypeModel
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

  async findOne(id: string): Promise<PlatformType | null> {
    return this.platformTypeModel.findById(id).exec();
  }

  async update(
    id: string,
    updatePlatformTypeDto: UpdatePlatformTypeDto,
  ): Promise<PlatformType> {
    const { name, colorDisplay } = updatePlatformTypeDto;

    if (name) {
      const existingByName = await this.platformTypeModel
        .findOne({ name, _id: { $ne: id } })
        .exec();
      if (existingByName) {
        throw new ConflictException(
          `Platform type with name '${name}' already exists.`,
        );
      }
    }

    if (colorDisplay) {
      const existingByColor = await this.platformTypeModel
        .findOne({ colorDisplay, _id: { $ne: id } })
        .exec();
      if (existingByColor) {
        throw new ConflictException(
          `Color '${colorDisplay}' is already in use by another platform type.`,
        );
      }
    }

    const updatedPlatformType = await this.platformTypeModel
      .findByIdAndUpdate(id, updatePlatformTypeDto, { new: true })
      .exec();

    if (!updatedPlatformType) {
      throw new NotFoundException(`Platform type with ID '${id}' not found.`);
    }

    return updatedPlatformType;
  }

  async remove(id: string): Promise<PlatformType | null> {
    return this.platformTypeModel.findByIdAndDelete(id).exec();
  }
}
