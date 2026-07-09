import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { MarketsService } from './markets.service';
import { CreateMarketDto } from './dto/create-market.dto';
import { UpdateMarketDto } from './dto/update-market.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Market } from './schemas/market.schema';

@Controller('markets')
export class MarketsController {
  constructor(private readonly marketsService: MarketsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createMarketDto: CreateMarketDto,
  ): Promise<SuccessResponse<Market>> {
    const market = await this.marketsService.create(createMarketDto);
    return new SuccessResponse('Market created successfully', market);
  }

  @Get()
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<SuccessResponse<any>> {
    const result = await this.marketsService.findAll(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
    return new SuccessResponse('Markets retrieved successfully', result);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Market>> {
    const market = await this.marketsService.findOne(id);
    return new SuccessResponse('Market retrieved successfully', market);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateMarketDto: UpdateMarketDto,
  ): Promise<SuccessResponse<Market>> {
    const market = await this.marketsService.update(id, updateMarketDto);
    return new SuccessResponse('Market updated successfully', market);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.marketsService.remove(id);
    return new SuccessResponse('Market deleted successfully', null);
  }
}
