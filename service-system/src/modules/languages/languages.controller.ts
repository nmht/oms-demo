import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { LanguagesService } from './languages.service';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Language } from './schemas/language.schema';

@Controller('languages')
export class LanguagesController {
  constructor(private readonly languagesService: LanguagesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createLanguageDto: CreateLanguageDto
  ): Promise<SuccessResponse<Language>> {
    const language = await this.languagesService.create(createLanguageDto);
    return new SuccessResponse('Language created successfully', language);
  }

  @Get()
  async findAll(): Promise<SuccessResponse<Language[]>> {
    const languages = await this.languagesService.findAll();
    return new SuccessResponse('Languages retrieved successfully', languages);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Language>> {
    const language = await this.languagesService.findOne(id);
    return new SuccessResponse('Language retrieved successfully', language);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateLanguageDto: UpdateLanguageDto,
  ): Promise<SuccessResponse<Language>> {
    const language = await this.languagesService.update(id, updateLanguageDto);
    return new SuccessResponse('Language updated successfully', language);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.languagesService.remove(id);
    return new SuccessResponse('Language deleted successfully', null);
  }
}
