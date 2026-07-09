import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
} from '@nestjs/common';
import { ProductCategoriesService } from './product-categories.service';
import { CreateProductCategoryDto } from './dto/create-product-category.dto';
import { QueryProductCategoriesDto } from './dto/query-product-categories.dto';
import { ProductCategory } from './schemas/product-category.schema';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('product-categories')
export class ProductCategoriesController {
  constructor(
    private readonly productCategoriesService: ProductCategoriesService,
  ) {}

  @Post()
  async create(
    @Body() createProductCategoryDto: CreateProductCategoryDto,
  ): Promise<SuccessResponse<ProductCategory>> {
    const category = await this.productCategoriesService.create(
      createProductCategoryDto,
    );
    return new SuccessResponse('Category created successfully.', category);
  }

  @Get()
  async findAll(@Query() query: QueryProductCategoriesDto): Promise<
    SuccessResponse<{
      items: ProductCategory[];
      total: number;
      page: number;
      pages: number;
    }>
  > {
    const result = await this.productCategoriesService.findAllWithCount(query);
    return new SuccessResponse('Categories retrieved successfully.', result);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponse<ProductCategory | null>> {
    const category = await this.productCategoriesService.findOne(id);
    return new SuccessResponse('Category retrieved successfully.', category);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProductCategoryDto: CreateProductCategoryDto,
  ): Promise<SuccessResponse<ProductCategory | null>> {
    const category = await this.productCategoriesService.update(
      id,
      updateProductCategoryDto,
    );
    return new SuccessResponse('Category updated successfully.', category);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.productCategoriesService.remove(id);
    return new SuccessResponse('Category deleted successfully.', null);
  }
}
