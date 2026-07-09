import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Country, CountryDocument } from './schemas/country.schema';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';

@Injectable()
export class CountriesService {
  constructor(
    @InjectModel(Country.name) private countryModel: Model<CountryDocument>,
  ) {}

  async create(createCountryDto: CreateCountryDto): Promise<Country> {
    const existingCountry = await this.countryModel.findOne({ name: createCountryDto.name });
    if (existingCountry) {
      throw new ConflictException('Country with this name already exists');
    }
    const createdCountry = new this.countryModel(createCountryDto);
    return createdCountry.save();
  }

  async findAll(): Promise<Country[]> {
    return this.countryModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Country> {
    const country = await this.countryModel.findById(id).exec();
    if (!country) {
      throw new NotFoundException('Country not found');
    }
    return country;
  }

  async update(id: string, updateCountryDto: UpdateCountryDto): Promise<Country> {
    if (updateCountryDto.name) {
      const existingCountry = await this.countryModel.findOne({ name: updateCountryDto.name, _id: { $ne: id } });
      if (existingCountry) {
        throw new ConflictException('Country with this name already exists');
      }
    }

    const updatedCountry = await this.countryModel
      .findByIdAndUpdate(id, { ...updateCountryDto, updatedAt: new Date() }, { new: true })
      .exec();

    if (!updatedCountry) {
      throw new NotFoundException('Country not found');
    }

    return updatedCountry;
  }

  async remove(id: string): Promise<void> {
    const result = await this.countryModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Country not found');
    }
  }
}
