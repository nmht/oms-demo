import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { QueryStoresDto } from './dto/query-stores.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Store } from './schemas/store.schema';
import { StoreAccessGuard } from '../../auth/store-access.guard';

@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  async create(
    @Body() createStoreDto: CreateStoreDto,
  ): Promise<SuccessResponse<Store>> {
    const store = await this.storesService.create(createStoreDto);
    return new SuccessResponse('Store created successfully.', store);
  }

  @Get()
  async findAll(
    @Query() queryStoresDto: QueryStoresDto,
  ): Promise<SuccessResponse<any>> {
    const stores = await this.storesService.findAll(queryStoresDto);
    return new SuccessResponse('Stores retrieved successfully.', stores);
  }

  @Get(':id')
  @UseGuards(StoreAccessGuard)
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Store>> {
    const store = await this.storesService.findOne(id);
    return new SuccessResponse('Store retrieved successfully.', store);
  }

  @Get(':id/shops')
  @UseGuards(StoreAccessGuard)
  async findShopsByStore(@Param('id') id: string): Promise<SuccessResponse<any>> {
    const shops = await this.storesService.findShopsByStore(id);
    return new SuccessResponse('Shops retrieved successfully.', shops);
  }

  @Patch(':id')
  @UseGuards(StoreAccessGuard)
  async update(
    @Param('id') id: string,
    @Body() updateStoreDto: UpdateStoreDto,
  ): Promise<SuccessResponse<Store>> {
    const store = await this.storesService.update(id, updateStoreDto);
    return new SuccessResponse('Store updated successfully.', store);
  }

  @Delete(':id')
  @UseGuards(StoreAccessGuard)
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.storesService.remove(id);
    return new SuccessResponse('Store deleted successfully.', null);
  }
}
