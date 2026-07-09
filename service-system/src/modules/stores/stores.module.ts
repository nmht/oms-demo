import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ApisModule } from '../../apis/apis.module';
import { StoresController } from './stores.controller';
import { StoresService } from './stores.service';
import { Store, StoreSchema } from './schemas/store.schema';
import { StoreAccessGuard } from '../../auth/store-access.guard';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Supplier, SupplierSchema } from '../suppliers/schemas/supplier.schema';
import { Buyer, BuyerSchema } from '../buyers/schemas/buyer.schema';
import { Shop, ShopSchema } from '../shops/schemas/shop.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Store.name, schema: StoreSchema },
      { name: User.name, schema: UserSchema },
      { name: Supplier.name, schema: SupplierSchema },
      { name: Buyer.name, schema: BuyerSchema },
      { name: Shop.name, schema: ShopSchema },
    ]),
    ApisModule,
  ],
  controllers: [StoresController],
  providers: [StoresService, StoreAccessGuard],
  exports: [StoresService],
})
export class StoresModule {}
