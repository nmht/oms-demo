import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Logger,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GatewayAuthService } from './gateway-auth.service';
import { RESOURCE_KEY } from './resource.decorator';

// Metadata keys for decorators
export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

@Injectable()
export class GatewayAuthGuard implements CanActivate {
  private readonly logger = new Logger(GatewayAuthGuard.name);

  constructor(
    private reflector: Reflector,
    private authService: GatewayAuthService,
  ) { }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    try {
      // Validate that request came from API Gateway
      this.authService.validateGatewayRequest(request.headers);

      // Extract user information
      const user = this.authService.extractUserFromHeaders(request.headers);

      // Attach user to request for use in controllers
      request.user = user;

      this.logger.log(
        `[${method} ${url}] User: ${user.id} | Permissions: ${JSON.stringify(user.permissions ?? [])} | StoreIds: ${JSON.stringify(user.storeIds ?? [])}`,
      );

      // Check permission requirements (Explicit Override)
      const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
        PERMISSIONS_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (requiredPermissions && requiredPermissions.length > 0) {
        this.logger.log(
          `[${method} ${url}] Explicit @RequirePermissions check: ${requiredPermissions.join(', ')}`,
        );
        try {
          this.authService.requireAnyPermission(user, requiredPermissions);
        } catch {
          this.logger.warn(
            `[${method} ${url}] DENIED — user lacks explicit permissions. Required: [${requiredPermissions.join(', ')}], Has: ${JSON.stringify(user.permissions ?? [])}`,
          );
          return false;
        }
      } else {
        // Auto-infer permission from @Resource metadata
        const resource = this.reflector.getAllAndOverride<string>(
          RESOURCE_KEY,
          [context.getHandler(), context.getClass()],
        );

        if (resource) {
          const action = method.toUpperCase() === 'GET' ? 'read' : 'write';
          const inferredPermission = `store.${resource}.${action}`;

          this.logger.log(
            `[${method} ${url}] Auto-inferred permission check: ${inferredPermission}`,
          );
          try {
            this.authService.requireAnyPermission(user, [inferredPermission]);
          } catch {
            this.logger.warn(
              `[${method} ${url}] DENIED — user lacks inferred permission. Required: [${inferredPermission}], Has: ${JSON.stringify(user.permissions ?? [])}`,
            );
            return false;
          }
        } else {
          this.logger.log(
            `[${method} ${url}] No @RequirePermissions or @Resource metadata found — skipping permission check.`,
          );
        }
      }

      return true;
    } catch (error) {
      this.logger.error(`[${method} ${url}] Auth guard error: ${(error as Error).message}`);
      return false;
    }
  }
}
