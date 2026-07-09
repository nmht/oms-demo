import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Market, MarketDocument } from './schemas/market.schema';
import { CreateMarketDto } from './dto/create-market.dto';
import { UpdateMarketDto } from './dto/update-market.dto';

@Injectable()
export class MarketsService {
  constructor(
    @InjectModel(Market.name) private marketModel: Model<MarketDocument>,
  ) {}

  async create(createMarketDto: CreateMarketDto): Promise<Market> {
    const existingMarket = await this.marketModel
      .findOne({ code: createMarketDto.code.toUpperCase() })
      .exec();
    if (existingMarket) {
      throw new ConflictException('Market with this code already exists');
    }
    const created = new this.marketModel(createMarketDto);
    return created.save();
  }

  async findAll(page = 1, limit = 10): Promise<{ data: Market[]; total: number; page: number; limit: number; totalPages: number }> {
    const skip = (page - 1) * limit;
    const [total, data] = await Promise.all([
      this.marketModel.countDocuments().exec(),
      this.marketModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
    ]);
    return {
      data: data as any[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Market> {
    const market = await this.marketModel.findById(id).exec();
    if (!market) {
      throw new NotFoundException('Market not found');
    }
    return market;
  }

  async update(id: string, updateMarketDto: UpdateMarketDto): Promise<Market> {
    if (updateMarketDto.code) {
      const existing = await this.marketModel
        .findOne({ code: updateMarketDto.code.toUpperCase(), _id: { $ne: id } })
        .exec();
      if (existing) {
        throw new ConflictException('Market with this code already exists');
      }
    }

    const updatedMarket = await this.marketModel
      .findByIdAndUpdate(id, { ...updateMarketDto, updatedAt: new Date() }, { new: true })
      .exec();

    if (!updatedMarket) {
      throw new NotFoundException('Market not found');
    }

    return updatedMarket;
  }

  async remove(id: string): Promise<void> {
    const result = await this.marketModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Market not found');
    }
  }
}
