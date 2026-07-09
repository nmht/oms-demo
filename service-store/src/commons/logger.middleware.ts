import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('GatewayRequest');

  use(req: Request, res: Response, next: NextFunction) {
    if (process.env.LOG_REQUESTS === 'true') {
      const { method, originalUrl: url, headers, body } = req;

      res.on('finish', () => {
        const { statusCode } = res;
        try {
          const logObject = {
            message: 'Incoming Gateway Request',
            source: 'Gateway->Store',
            method,
            url,
            statusCode,
            headers,
            payload: body,
          };
          this.logger.debug(logObject);
        } catch (e) {
          this.logger.error(`Failed to log request for ${method} ${url}`, e);
        }
      });
    }
    next();
  }

  private safeStringify(obj: any): string {
    if (obj === undefined || obj === null) return '[empty]';
    try {
      // Check for empty object, which can happen if body is not parsed
      if (typeof obj === 'object' && Object.keys(obj).length === 0) {
        return '[empty object]';
      }
      const s = JSON.stringify(obj);
      return s.length > 10_000 ? s.slice(0, 10_000) + '...<truncated>' : s;
    } catch {
      return '[unserializable]';
    }
  }
}
