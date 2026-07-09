import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Shop, ShopDocument } from './schemas/shop.schema';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { QueryShopsDto } from './dto/query-shops.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class ShopsService {
  constructor(@InjectModel(Shop.name) private shopModel: Model<ShopDocument>) {}

  async create(createShopDto: CreateShopDto): Promise<Shop> {
    const { code } = createShopDto;
    const existingByCode = await this.shopModel.findOne({ code }).exec();
    if (existingByCode) {
      throw new ConflictException(`Shop with code '${code}' already exists.`);
    }
    const createdShop = new this.shopModel(createShopDto);
    return createdShop.save();
  }

  async findAll(queryDto: QueryShopsDto): Promise<PaginationResponseDto<Shop>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<ShopDocument>(this.shopModel, queryDto);

    const [total, data] = await Promise.all([
      this.shopModel.countDocuments(filter as any).exec(),
      this.shopModel
        .find(filter as any, projection)
        .populate('platform_id', 'name')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const transformedData = data.map((shop) => {
      const { platform_id, ...rest } = shop as any;
      return {
        ...rest,
        platform: platform_id,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: transformedData,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Shop> {
    const shop = await this.shopModel.findById(id).exec();
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async update(id: string, updateShopDto: UpdateShopDto): Promise<Shop> {
    if (updateShopDto.code) {
      const existingShop = await this.shopModel
        .findOne({ code: updateShopDto.code, _id: { $ne: id } })
        .exec();
      if (existingShop) {
        throw new ConflictException(
          `Shop with code '${updateShopDto.code}' already exists.`,
        );
      }
    }

    const updatedShop = await this.shopModel
      .findByIdAndUpdate(id, updateShopDto, { new: true })
      .exec();

    if (!updatedShop) {
      throw new NotFoundException('Shop not found');
    }

    return updatedShop;
  }

  async remove(id: string): Promise<void> {
    const result = await this.shopModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Shop not found');
    }
  }
}
