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
import { CountriesService } from './countries.service';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Country } from './schemas/country.schema';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createCountryDto: CreateCountryDto
  ): Promise<SuccessResponse<Country>> {
    const country = await this.countriesService.create(createCountryDto);
    return new SuccessResponse('Country created successfully', country);
  }

  @Get()
  async findAll(): Promise<SuccessResponse<Country[]>> {
    const countries = await this.countriesService.findAll();
    return new SuccessResponse('Countries retrieved successfully', countries);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Country>> {
    const country = await this.countriesService.findOne(id);
    return new SuccessResponse('Country retrieved successfully', country);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCountryDto: UpdateCountryDto,
  ): Promise<SuccessResponse<Country>> {
    const country = await this.countriesService.update(id, updateCountryDto);
    return new SuccessResponse('Country updated successfully', country);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.countriesService.remove(id);
    return new SuccessResponse('Country deleted successfully', null);
  }
}
