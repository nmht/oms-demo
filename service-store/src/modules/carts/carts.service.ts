import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart } from './schemas/cart.schema';
import { CreateCartDto } from './dto/create-cart.dto';

@Injectable()
export class CartsService {
  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<Cart>,
  ) {}

  async create(createCartDto: CreateCartDto): Promise<Cart> {
    const createdCart = new this.cartModel(createCartDto);
    return createdCart.save();
  }

  async findAll(): Promise<Cart[]> {
    return this.cartModel.find().exec();
  }

  async findOne(id: string): Promise<Cart | null> {
    return this.cartModel.findById(id).exec();
  }

  async update(id: string, updateCartDto: CreateCartDto): Promise<Cart | null> {
    return this.cartModel
      .findByIdAndUpdate(id, updateCartDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<any> {
    return this.cartModel.findByIdAndDelete(id).exec();
  }
}
