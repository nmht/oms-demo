import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller';

// Deprecation proxy module: no DB models/providers registered
@Module({
  imports: [],
  controllers: [CustomersController],
  providers: [],
  exports: [],
})
export class CustomersModule {}
