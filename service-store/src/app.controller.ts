import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './auth/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @Public()
  getHealth(): object {
    return {
      status: 'ok',
      service: 'store-service',
      timestamp: new Date().toISOString(),
      message: 'Store service is running',
    };
  }
}
