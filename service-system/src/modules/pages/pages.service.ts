import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Page, PageDocument } from './schemas/page.schema';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { QueryPagesDto } from './dto/query-pages.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';

@Injectable()
export class PagesService {
  constructor(@InjectModel(Page.name) private pageModel: Model<PageDocument>) {}

  async create(createPageDto: CreatePageDto): Promise<Page> {
    const { code } = createPageDto;
    const existingPage = await this.pageModel.findOne({ code }).exec();
    if (existingPage) {
      throw new ConflictException(`Page with code '${code}' already exists.`);
    }
    const createdPage = new this.pageModel(createPageDto);
    return createdPage.save();
  }

  async findAll(queryDto: QueryPagesDto): Promise<PaginationResponseDto<Page>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<PageDocument>(this.pageModel, queryDto);

    const [total, data] = await Promise.all([
      this.pageModel.countDocuments(filter as any).exec(),
      this.pageModel
        .find(filter as any, projection)
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Page> {
    const page = await this.pageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }
    return page;
  }

  async update(id: string, updatePageDto: UpdatePageDto): Promise<Page> {
    if (updatePageDto.code) {
      const existingPage = await this.pageModel
        .findOne({ code: updatePageDto.code, _id: { $ne: id } })
        .exec();
      if (existingPage) {
        throw new ConflictException(
          `Page with code '${updatePageDto.code}' already exists.`,
        );
      }
    }

    const updatedPage = await this.pageModel
      .findByIdAndUpdate(id, updatePageDto, { new: true })
      .exec();

    if (!updatedPage) {
      throw new NotFoundException('Page not found');
    }

    return updatedPage;
  }

  async remove(id: string): Promise<void> {
    const result = await this.pageModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Page not found');
    }
  }
}
