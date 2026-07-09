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
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { Coupon } from './schemas/coupon.schema';
import { SuccessResponse } from '../../commons/dto/api-response.dto';
import { GatewayUser } from '../../auth/gateway-user.decorator';

@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post()
  async create(
    @Body() createCouponDto: CreateCouponDto,
    @GatewayUser() user: any,
  ): Promise<SuccessResponse<Coupon>> {
    const coupon = await this.couponsService.create(createCouponDto, user.id);
    return new SuccessResponse('Coupon created successfully.', coupon);
  }

  @Get()
  async findAll(
    @Query('store_id') store_id: string,
  ): Promise<SuccessResponse<Coupon[]>> {
    const coupons = await this.couponsService.findAll(store_id);
    return new SuccessResponse('Coupons retrieved successfully.', coupons);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Query('store_id') store_id: string,
  ): Promise<SuccessResponse<Coupon | null>> {
    const coupon = await this.couponsService.findOne(id, store_id);
    return new SuccessResponse('Coupon retrieved successfully.', coupon);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCouponDto: Partial<CreateCouponDto>,
    @Query('store_id') store_id: string,
    @GatewayUser() user: any,
  ): Promise<SuccessResponse<Coupon | null>> {
    const coupon = await this.couponsService.update(
      id,
      updateCouponDto,
      user.id,
      store_id,
    );
    return new SuccessResponse('Coupon updated successfully.', coupon);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Query('store_id') store_id: string,
  ): Promise<SuccessResponse<null>> {
    await this.couponsService.remove(id, store_id);
    return new SuccessResponse('Coupon deleted successfully.', null);
  }
}

