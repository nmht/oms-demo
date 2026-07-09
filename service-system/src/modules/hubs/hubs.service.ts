import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hub, HubDocument } from './schemas/hub.schema';
import { CreateHubDto } from './dto/create-hub.dto';
import { UpdateHubDto } from './dto/update-hub.dto';
import { QueryHubsDto } from './dto/query-hubs.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class HubsService {
  constructor(@InjectModel(Hub.name) private hubModel: Model<HubDocument>) {}

  async create(createHubDto: CreateHubDto): Promise<Hub> {
    const existingHub = await this.hubModel.findOne({
      name: createHubDto.name,
    });
    if (existingHub) {
      throw new ConflictException('Hub already exists with this name');
    }

    const existingHubByColor = await this.hubModel.findOne({
      colorDisplay: createHubDto.colorDisplay,
    });
    if (existingHubByColor) {
      throw new ConflictException(
        'This color is already in use by another hub',
      );
    }
    const createdHub = new this.hubModel(createHubDto);
    return createdHub.save();
  }

  async findAll(queryDto: QueryHubsDto): Promise<PaginationResponseDto<Hub>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<HubDocument>(this.hubModel, queryDto);

    const [total, data] = await Promise.all([
      this.hubModel.countDocuments(filter as any).exec(),
      this.hubModel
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

  async findOne(id: string): Promise<Hub> {
    const hub = await this.hubModel.findById(id).exec();
    if (!hub) {
      throw new NotFoundException('Hub not found');
    }
    return hub;
  }

  async update(id: string, updateHubDto: UpdateHubDto): Promise<Hub> {
    if (updateHubDto.name) {
      const existingHub = await this.hubModel.findOne({
        name: updateHubDto.name,
        _id: { $ne: id },
      });
      if (existingHub) {
        throw new ConflictException('Hub name already exists');
      }
    }
    if (updateHubDto.colorDisplay) {
      const existingHubByColor = await this.hubModel.findOne({
        colorDisplay: updateHubDto.colorDisplay,
        _id: { $ne: id },
      });
      if (existingHubByColor) {
        throw new ConflictException(
          'This color is already in use by another hub',
        );
      }
    }
    const updatedHub = await this.hubModel
      .findByIdAndUpdate(id, updateHubDto, { new: true })
      .exec();
    if (!updatedHub) {
      throw new NotFoundException('Hub not found');
    }
    return updatedHub;
  }

  async remove(id: string): Promise<void> {
    const result = await this.hubModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Hub not found');
    }
  }
}
