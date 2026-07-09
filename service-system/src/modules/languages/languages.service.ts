import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Language, LanguageDocument } from './schemas/language.schema';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';

@Injectable()
export class LanguagesService {
  constructor(
    @InjectModel(Language.name) private languageModel: Model<LanguageDocument>,
  ) {}

  async create(createLanguageDto: CreateLanguageDto): Promise<Language> {
    const existingLanguage = await this.languageModel.findOne({ name: createLanguageDto.name });
    if (existingLanguage) {
      throw new ConflictException('Language with this name already exists');
    }
    const createdLanguage = new this.languageModel(createLanguageDto);
    return createdLanguage.save();
  }

  async findAll(): Promise<Language[]> {
    return this.languageModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Language> {
    const language = await this.languageModel.findById(id).exec();
    if (!language) {
      throw new NotFoundException('Language not found');
    }
    return language;
  }

  async update(id: string, updateLanguageDto: UpdateLanguageDto): Promise<Language> {
    if (updateLanguageDto.name) {
      const existingLanguage = await this.languageModel.findOne({ name: updateLanguageDto.name, _id: { $ne: id } });
      if (existingLanguage) {
        throw new ConflictException('Language with this name already exists');
      }
    }

    const updatedLanguage = await this.languageModel
      .findByIdAndUpdate(id, { ...updateLanguageDto, updatedAt: new Date() }, { new: true })
      .exec();

    if (!updatedLanguage) {
      throw new NotFoundException('Language not found');
    }

    return updatedLanguage;
  }

  async remove(id: string): Promise<void> {
    const result = await this.languageModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Language not found');
    }
  }
}
