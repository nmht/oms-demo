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
import { BuyersService } from './buyers.service';
import { CreateBuyerDto } from './dto/create-buyer.dto';
import { UpdateBuyerDto } from './dto/update-buyer.dto';
import { QueryBuyersDto } from './dto/query-buyers.dto';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { Buyer } from './schemas/buyer.schema';

@Controller('buyers')
export class BuyersController {
  constructor(private readonly buyersService: BuyersService) {}

  @Post()
  async create(
    @Body() createBuyerDto: CreateBuyerDto,
  ): Promise<SuccessResponse<Buyer>> {
    const data = await this.buyersService.create(createBuyerDto);
    return new SuccessResponse('Buyer created successfully', data);
  }

  @Get()
  async findAll(@Query() query: QueryBuyersDto): Promise<SuccessResponse<any>> {
    const result = await this.buyersService.findAll(query);
    return new SuccessResponse('Buyers retrieved successfully', result);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SuccessResponse<Buyer>> {
    const data = await this.buyersService.findOne(id);
    return new SuccessResponse('Buyer retrieved successfully', data);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateBuyerDto: UpdateBuyerDto,
  ): Promise<SuccessResponse<Buyer>> {
    const data = await this.buyersService.update(id, updateBuyerDto);
    return new SuccessResponse('Buyer updated successfully', data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.buyersService.remove(id);
    return new SuccessResponse('Buyer deleted successfully', null);
  }
}
