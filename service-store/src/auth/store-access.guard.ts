import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  applyDecorators,
  UseGuards,
} from '@nestjs/common';
import { GatewayAuthService } from './gateway-auth.service';

/**
 * Guard that enforces the authenticated user has access to the :storeId
 * route parameter. Relies on GatewayAuthGuard having already run and
 * attached request.user (a GatewayUser) to the request.
 */
@Injectable()
export class StoreAccessGuard implements CanActivate {
  constructor(private readonly authService: GatewayAuthService) { }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // enrich by GatewayAuthGuard, contain permissions and storeIds
    const storeId = request.params?.storeId;

    if (!storeId) {
      throw new ForbiddenException('Store ID missing from route');
    }

    this.authService.requireStoreAccess(user, storeId);
    return true;
  }
}

/**
 * Decorator that applies StoreAccessGuard to a controller or route handler.
 * Use on controllers whose routes are all scoped to a :storeId param.
 *
 * @example
 * @RequireStoreAccess()
 * @Controller('store/:storeId/products')
 * export class ProductsController {}
 */
export const RequireStoreAccess = () => applyDecorators(UseGuards(StoreAccessGuard));
