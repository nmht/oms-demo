import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from './schemas/product.schema';
import { SuccessResponse, PaginatedResult } from '../../commons/dto/api-response.dto';
import { GatewayUser as GatewayUserType } from '../../auth/gateway-auth.service';
import { GatewayUser } from '../../auth/gateway-user.decorator';
import { RequireStoreAccess } from '../../auth/store-access.guard';
import { Resource } from '../../auth/resource.decorator';

export interface ProductListQuery {
  page?: string;
  limit?: string;
  sort?: 'name' | 'price' | 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
  minPrice?: string;
  maxPrice?: string;
  category?: string;
  inStock?: string;
  search?: string;
}

@RequireStoreAccess()
@Resource('products')
@Controller('store/:storeId/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  async create(
    @Param('storeId') storeId: string,
    @Body() createProductDto: CreateProductDto,
    @GatewayUser() user: GatewayUserType,
  ): Promise<SuccessResponse<Product>> {
    createProductDto.listed_at = storeId;
    const product = await this.productsService.create(createProductDto, user.id);
    return new SuccessResponse('Product created successfully.', product);
  }

  @Get()
  async list(
    @Param('storeId') storeId: string,
    @GatewayUser() user: GatewayUserType,
    @Query() query: ProductListQuery,
  ): Promise<SuccessResponse<PaginatedResult<Product>>> {
    const result = await this.productsService.find(storeId, {
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      sort: query.sort,
      order: query.order,
      minPrice: query.minPrice !== undefined ? parseFloat(query.minPrice) : undefined,
      maxPrice: query.maxPrice !== undefined ? parseFloat(query.maxPrice) : undefined,
      category: query.category || undefined,
      inStock:
        query.inStock !== undefined
          ? ['true', '1', 'yes'].includes(String(query.inStock).toLowerCase())
          : undefined,
      search: query.search || undefined,
    });

    return new SuccessResponse('Products retrieved successfully.', result);
  }

  @Get(':id')
  async findOne(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
  ): Promise<SuccessResponse<Product | null>> {
    const product = await this.productsService.findOne(id);
    if (!product) {
      return new SuccessResponse('Product retrieved successfully.', null);
    }

    if (product.listed_at !== storeId) {
      throw new NotFoundException('Product not found');
    }

    return new SuccessResponse('Product retrieved successfully.', product);
  }

  @Put(':id')
  async update(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
    @Body() updateProductDto: CreateProductDto,
    @GatewayUser() user: GatewayUserType,
  ): Promise<SuccessResponse<Product | null>> {
    const existing = await this.productsService.findOne(id);
    if (!existing) {
      return new SuccessResponse('Product updated successfully.', null);
    }

    if (existing.listed_at !== storeId) {
      throw new NotFoundException('Product not found');
    }

    const product = await this.productsService.update(id, updateProductDto, user.id);
    return new SuccessResponse('Product updated successfully.', product);
  }

  @Delete(':id')
  async remove(
    @Param('storeId') storeId: string,
    @Param('id') id: string,
  ): Promise<SuccessResponse<null>> {
    const existing = await this.productsService.findOne(id);
    if (existing) {
      if (existing.listed_at !== storeId) {
        throw new NotFoundException('Product not found');
      }
      await this.productsService.remove(id);
    }
    return new SuccessResponse('Product deleted successfully.', null);
  }
}
