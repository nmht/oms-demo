import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Buyer, BuyerDocument } from './schemas/buyer.schema';
import { CreateBuyerDto } from './dto/create-buyer.dto';
import { UpdateBuyerDto } from './dto/update-buyer.dto';
import { QueryBuyersDto } from './dto/query-buyers.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class BuyersService {
  constructor(
    @InjectModel(Buyer.name)
    private readonly buyerModel: Model<BuyerDocument>,
  ) {}

  async create(createBuyerDto: CreateBuyerDto): Promise<Buyer> {
    const { code } = createBuyerDto;
    const existing = await this.buyerModel.findOne({ code }).exec();
    if (existing) {
      throw new ConflictException(`Buyer with code '${code}' already exists.`);
    }
    const createdBuyer = new this.buyerModel(createBuyerDto);
    return createdBuyer.save();
  }

  async findAll(
    queryDto: QueryBuyersDto,
    baseFilter: Record<string, any> = {},
  ): Promise<PaginationResponseDto<Buyer>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<BuyerDocument>(this.buyerModel, queryDto);

    const mergedFilter = { ...(filter as any), ...(baseFilter || {}) };

    const [total, data] = await Promise.all([
      this.buyerModel.countDocuments(mergedFilter as any).exec(),
      this.buyerModel
        .find(mergedFilter as any, projection)
        .populate('platform_id')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const transformedData = data.map((buyer) => {
      const { platform_id, ...rest } = buyer as any;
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

  async findOne(id: string): Promise<Buyer> {
    const buyer = await this.buyerModel
      .findById(id)
      .populate('platform_id')
      .exec();
    if (!buyer) {
      throw new NotFoundException(`Buyer with ID ${id} not found`);
    }
    return buyer;
  }

  async update(id: string, updateBuyerDto: UpdateBuyerDto): Promise<Buyer> {
    const { code } = updateBuyerDto;
    if (code) {
      const existing = await this.buyerModel
        .findOne({ code, _id: { $ne: id } })
        .exec();
      if (existing) {
        throw new ConflictException(
          `Buyer with code '${code}' already exists.`,
        );
      }
    }

    const buyer = await this.buyerModel
      .findByIdAndUpdate(id, updateBuyerDto, { new: true })
      .exec();
    if (!buyer) {
      throw new NotFoundException(`Buyer with ID ${id} not found`);
    }
    return buyer;
  }

  async remove(id: string): Promise<any> {
    return this.buyerModel.findByIdAndDelete(id).exec();
  }
}
