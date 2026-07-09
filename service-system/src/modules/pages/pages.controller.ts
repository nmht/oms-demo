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
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { QueryPagesDto } from './dto/query-pages.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Page } from './schemas/page.schema';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Post()
  async create(
    @Body() createPageDto: CreatePageDto,
  ): Promise<SuccessResponse<Page>> {
    const page = await this.pagesService.create(createPageDto);
    return new SuccessResponse('Page created successfully.', page);
  }

  @Get()
  async findAll(
    @Query() queryPagesDto: QueryPagesDto,
  ): Promise<SuccessResponse<any>> {
    const pages = await this.pagesService.findAll(queryPagesDto);
    return new SuccessResponse('Pages retrieved successfully.', pages);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Page>> {
    const page = await this.pagesService.findOne(id);
    return new SuccessResponse('Page retrieved successfully.', page);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePageDto: UpdatePageDto,
  ): Promise<SuccessResponse<Page>> {
    const page = await this.pagesService.update(id, updatePageDto);
    return new SuccessResponse('Page updated successfully.', page);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.pagesService.remove(id);
    return new SuccessResponse('Page deleted successfully.', null);
  }
}
