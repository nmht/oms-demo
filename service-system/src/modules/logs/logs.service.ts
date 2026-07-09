import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { SystemLog, SystemLogDocument } from './schemas/system-log.schema';
import { CreateLogDto } from './dto/create-log.dto';
import { QueryLogsDto } from './dto/query-logs.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';

@Injectable()
export class LogsService {
  private readonly logger = new Logger(LogsService.name);

  constructor(
    @InjectModel(SystemLog.name)
    private readonly logModel: Model<SystemLogDocument>,
  ) {}

  async createLog(dto: CreateLogDto): Promise<SystemLog> {
    const doc = new this.logModel({
      ...dto,
      timestamp: dto.timestamp ?? new Date(),
    });
    return doc.save();
  }

  async findAll(
    queryDto: QueryLogsDto,
  ): Promise<PaginationResponseDto<SystemLog>> {
    const page = queryDto.page ?? 1;
    const limit = queryDto.limit ?? 20;
    const skip = (page - 1) * limit;

    const filter: FilterQuery<SystemLogDocument> = {};

    if (queryDto.level) filter.level = queryDto.level;
    if (queryDto.type) filter.type = queryDto.type;
    if (queryDto.service) filter.service = queryDto.service;
    if (queryDto.hub) filter.hub = queryDto.hub;

    if (queryDto.startDate || queryDto.endDate) {
      filter.timestamp = {};
      if (queryDto.startDate) filter.timestamp.$gte = new Date(queryDto.startDate);
      if (queryDto.endDate) filter.timestamp.$lte = new Date(queryDto.endDate);
    }

    if (queryDto.search) {
      filter.$or = [
        { message: { $regex: queryDto.search, $options: 'i' } },
        { path: { $regex: queryDto.search, $options: 'i' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.logModel.countDocuments(filter).exec(),
      this.logModel
        .find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    return {
      data: data as SystemLog[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /** Called by the RabbitMQ consumer to persist an incoming log event */
  async persistFromQueue(payload: CreateLogDto): Promise<void> {
    try {
      await this.createLog(payload);
    } catch (err) {
      this.logger.error('Failed to persist log from queue', err);
    }
  }

  /** Aggregated counts by level — used for the frontend stats bar */
  async getStats(
    service?: string,
    hub?: string,
    sinceHours = 24,
  ): Promise<Record<string, number>> {
    const since = new Date(Date.now() - sinceHours * 60 * 60 * 1000);
    const filter: FilterQuery<SystemLogDocument> = { timestamp: { $gte: since } };
    if (service) filter.service = service;
    if (hub) filter.hub = hub;

    const result = await this.logModel
      .aggregate([
        { $match: filter },
        { $group: { _id: '$level', count: { $sum: 1 } } },
      ])
      .exec();

    return result.reduce(
      (acc, r) => ({ ...acc, [r._id]: r.count }),
      { info: 0, warn: 0, error: 0, debug: 0 },
    );
  }
}
