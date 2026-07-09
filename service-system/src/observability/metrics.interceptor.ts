import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const method = request.method;
    const route = request.route?.path || request.url;

    return next.handle().pipe(
      tap({
        next: () => {
          const durationSeconds = (Date.now() - startTime) / 1000;
          const statusCode = response.statusCode;
          this.metricsService.recordHttpRequest(
            method,
            route,
            statusCode,
            durationSeconds,
          );
        },
        error: (error) => {
          const durationSeconds = (Date.now() - startTime) / 1000;
          const statusCode = error.status || 500;
          this.metricsService.recordHttpRequest(
            method,
            route,
            statusCode,
            durationSeconds,
          );
        },
      }),
    );
  }
}
