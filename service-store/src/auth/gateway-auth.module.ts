import { Module, Global } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { GatewayAuthService } from './gateway-auth.service';
import { GatewayAuthGuard } from './gateway-auth.guard';
import { StoreAccessGuard } from './store-access.guard';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    GatewayAuthService,
    StoreAccessGuard,
    {
      provide: APP_GUARD,
      useClass: GatewayAuthGuard,
    },
  ],
  exports: [GatewayAuthService, StoreAccessGuard],
})
export class GatewayAuthModule {}
