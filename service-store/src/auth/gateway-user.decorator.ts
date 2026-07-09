import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { GatewayUser as GatewayUserType } from './gateway-auth.service';

/**
 * Custom decorator to extract the user object attached by the global GatewayAuthGuard.
 *
 * Usage:
 * @Get('profile')
 * getProfile(@GatewayUser() user: GatewayUserType) {
 *   return { user };
 * }
 */
export const GatewayUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): GatewayUserType => {
    const request = ctx.switchToHttp().getRequest();
    // The GatewayAuthGuard is global and responsible for attaching the user object.
    // This decorator simply retrieves it from the request.
    return request.user;
  },
);
