import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LogsService } from './logs.service';
import { QueryLogsDto } from './dto/query-logs.dto';
import { CreateLogDto } from './dto/create-log.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  /**
   * POST /logs — ingest a log entry directly (e.g. from internal services via HTTP)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateLogDto): Promise<SuccessResponse<any>> {
    const log = await this.logsService.createLog(dto);
    return new SuccessResponse('Log created successfully', log);
  }

  /**
   * GET /logs — paginated, filterable log retrieval for the admin UI
   * Query params: level, type, service, hub, startDate, endDate, search, page, limit
   */
  @Get()
  async findAll(@Query() queryDto: QueryLogsDto): Promise<SuccessResponse<any>> {
    const result = await this.logsService.findAll(queryDto);
    return new SuccessResponse('Logs retrieved successfully', result);
  }

  /**
   * GET /logs/stats — aggregated level counts for the last N hours
   * Query params: service, hub, sinceHours (default 24)
   */
  @Get('stats')
  async getStats(
    @Query('service') service?: string,
    @Query('hub') hub?: string,
    @Query('sinceHours') sinceHoursStr?: string,
  ): Promise<SuccessResponse<any>> {
    const sinceHours = sinceHoursStr ? parseInt(sinceHoursStr, 10) : 24;
    const stats = await this.logsService.getStats(service, hub, sinceHours);
    return new SuccessResponse('Log stats retrieved', stats);
  }
}
