import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { CartsService } from './carts.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { Cart } from './schemas/cart.schema';
import { SuccessResponse } from '../../commons/dto/api-response.dto';

@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Post()
  async create(
    @Body() createCartDto: CreateCartDto,
  ): Promise<SuccessResponse<Cart>> {
    const cart = await this.cartsService.create(createCartDto);
    return new SuccessResponse('Cart created successfully.', cart);
  }

  @Get()
  async findAll(): Promise<SuccessResponse<Cart[]>> {
    const carts = await this.cartsService.findAll();
    return new SuccessResponse('Carts retrieved successfully.', carts);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponse<Cart | null>> {
    const cart = await this.cartsService.findOne(id);
    return new SuccessResponse('Cart retrieved successfully.', cart);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCartDto: CreateCartDto,
  ): Promise<SuccessResponse<Cart | null>> {
    const cart = await this.cartsService.update(id, updateCartDto);
    return new SuccessResponse('Cart updated successfully.', cart);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<SuccessResponse<null>> {
    await this.cartsService.remove(id);
    return new SuccessResponse('Cart deleted successfully.', null);
  }
}
