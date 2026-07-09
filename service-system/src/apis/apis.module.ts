import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { ServiceBoothClient } from './rest/service-booth.client';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000, // 5 seconds
      maxRedirects: 5,
    }),
    ConfigModule,
  ],
  providers: [ServiceBoothClient],
  exports: [HttpModule, ServiceBoothClient],
})
export class ApisModule {}
