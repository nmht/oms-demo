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

import { RbacModule } from './rbac/rbac.module';
import {
  PlatformsModule,
  AgentsModule,
  StoresModule,
  SuppliersModule,
  PlatformTypesModule,
  UsersModule,
  RolesModule,
  PermissionsModule,
  ServicesModule,
  RolePermissionsModule,
  CustomersModule,
  ShopsModule,
  PagesModule,
  CountriesModule,
  LanguagesModule,
  HubsModule,
  UserRolesModule,
  LogsModule,
  MarketsModule,
  BuyersModule,
  SupplierProductsModule,
  DeliveriesModule,
  PaymentsModule,
  MasterStatusesModule,
} from './modules';
import { LoggerMiddleware } from './commons/logger.middleware';
import { ObservabilityModule } from './observability/observability.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI_SYSTEM ||
        'mongodb://root:example@mongodb-system:27017/system_db?authSource=admin',
    ),

    ObservabilityModule, // Observability with metrics and tracing
    PlatformsModule,
    AgentsModule,
    StoresModule,
    SuppliersModule,
    PlatformTypesModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    RbacModule,
    ServicesModule,
    RolePermissionsModule,
    CustomersModule,
    ShopsModule,
    PagesModule,
    CountriesModule,
    LanguagesModule,
    HubsModule,
    UserRolesModule,
    LogsModule,
    MarketsModule,
    BuyersModule,
    SupplierProductsModule,
    DeliveriesModule,
    PaymentsModule,
    MasterStatusesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
