import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { QueryShopsDto } from './dto/query-shops.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Shop } from './schemas/shop.schema';

@Controller('shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  async create(
    @Body() createShopDto: CreateShopDto,
  ): Promise<SuccessResponse<Shop>> {
    const shop = await this.shopsService.create(createShopDto);
    return new SuccessResponse('Shop created successfully.', shop);
  }

  @Get()
  async findAll(
    @Query() queryShopsDto: QueryShopsDto,
  ): Promise<SuccessResponse<any>> {
    const shops = await this.shopsService.findAll(queryShopsDto);
    return new SuccessResponse('Shops retrieved successfully.', shops);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Shop>> {
    const shop = await this.shopsService.findOne(id);
    return new SuccessResponse('Shop retrieved successfully.', shop);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto,
  ): Promise<SuccessResponse<Shop>> {
    const shop = await this.shopsService.update(id, updateShopDto);
    return new SuccessResponse('Shop updated successfully.', shop);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.shopsService.remove(id);
    return new SuccessResponse('Shop deleted successfully.', null);
  }
}
