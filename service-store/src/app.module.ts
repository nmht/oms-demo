import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ProductsModule } from './modules/products/products.module';
import { ProductCategoriesModule } from './modules/product-categories/product-categories.module';
import { CartsModule } from './modules/carts/carts.module';
import { OrdersModule } from './modules/orders/orders.module';
import { GatewayAuthModule } from './auth/gateway-auth.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { LoggerMiddleware } from './commons/logger.middleware';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRoot(
      process.env.MONGODB_URI_STORE || 'mongodb://localhost:27017/ecommerce',
    ),
    GatewayAuthModule, // New centralized auth module

    ProductsModule,
    ProductCategoriesModule,
    CartsModule,
    OrdersModule,
    CouponsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Removed global JWT guard - now using GatewayAuthGuard from GatewayAuthModule
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
