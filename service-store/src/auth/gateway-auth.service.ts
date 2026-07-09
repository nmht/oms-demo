import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';

export interface GatewayUser {
  id: string;
  permissions?: string[]; // service.resource.action
  storeIds?: string[];
}

@Injectable()
export class GatewayAuthService {
  private readonly logger = new Logger(GatewayAuthService.name);

  // Extract user information from API Gateway headers
  extractUserFromHeaders(
    headers: Record<string, string | string[]>,
  ): GatewayUser {
    const isAuthenticated = this.getHeaderValue(headers, 'x-authenticated') === 'true';
    if (!isAuthenticated) throw new UnauthorizedException('Request not authenticated by API Gateway');

    const authSource = this.getHeaderValue(headers, 'x-auth-source') || 'unknown';
    if (authSource !== 'api-gateway') throw new UnauthorizedException('Invalid authentication source');

    const userId = this.getHeaderValue(headers, 'x-user-id');
    if (!userId) throw new UnauthorizedException('User ID not provided by API Gateway');

    const user: GatewayUser = { id: userId };

    const permissionsHeader = this.getHeaderValue(headers, 'x-user-permissions');
    if (permissionsHeader) {
      try {
        const parsed = JSON.parse(permissionsHeader);
        // API Gateway wraps in {data:[]} envelope
        const raw = Array.isArray(parsed) ? parsed : parsed?.data ?? [];
        user.permissions = Array.isArray(raw) ? raw : [];
        this.logger.debug(`Parsed permissions for user ${userId}: ${JSON.stringify(user.permissions)}`);
      } catch (error) {
        this.logger.warn(`Failed to parse x-user-permissions header for user ${userId}: ${permissionsHeader}`);
        user.permissions = [];
      }
    } else {
      this.logger.warn(`x-user-permissions header is absent for user ${userId} — user will have no permissions`);
      user.permissions = [];
    }

    const storeIdsHeader = this.getHeaderValue(headers, 'x-user-store-ids');
    if (storeIdsHeader) {
      try {
        const parsed = JSON.parse(storeIdsHeader);
        // API Gateway wraps in {data:[]} envelope; each element is a full store object — extract _id
        const raw: any[] = Array.isArray(parsed) ? parsed : parsed?.data ?? [];
        user.storeIds = raw.map((s) => (typeof s === 'object' && s !== null ? String(s._id ?? s.id ?? s) : String(s)));
        this.logger.debug(`Resolved storeIds for user ${userId}: ${JSON.stringify(user.storeIds)}`);
      } catch (error) {
        this.logger.warn(`Failed to parse x-user-store-ids header for user ${userId}: ${storeIdsHeader}`);
        user.storeIds = [];
      }
    } else {
      this.logger.warn(`x-user-store-ids header is absent for user ${userId} — store access checks will fail`);
      user.storeIds = [];
    }

    return user;
  }

  // Check if user has any of the required permissions.
  // Supports wildcard segments: 'all' matches any value in that position.
  // e.g. 'all.all.all' grants everything; 'store.all.read' grants any resource read in store.
  requireAnyPermission(user: GatewayUser, permissions: string[]): void {
    const userPerms = user.permissions ?? [];

    const matches = permissions.some((required) =>
      userPerms.some((granted) => this.permissionMatches(granted, required)),
    );

    if (!matches) {
      this.logger.warn(
        `Permission denied for user ${user.id}. Required one of: [${permissions.join(', ')}], Has: [${userPerms.join(', ')}]`,
      );
      throw new ForbiddenException(
        `Missing required permissions. Need one of: ${permissions.join(', ')}`,
      );
    }
  }

  // Checks if a granted permission satisfies a required permission.
  // Each permission is 'service.resource.action'; 'all' is a wildcard segment.
  private permissionMatches(granted: string, required: string): boolean {
    const grantedParts = granted.split('.');
    const requiredParts = required.split('.');

    if (grantedParts.length !== requiredParts.length) return false;

    return grantedParts.every(
      (segment, i) => segment === 'all' || segment === requiredParts[i],
    );
  }

  // Lightweight sync check: is the user authorized for this storeId?
  // Checks storeId membership only — no HTTP calls.
  requireStoreAccess(user: GatewayUser, storeId: string): void {
    const authorized = (user.storeIds || []).includes(storeId);

    if (!authorized) {
      this.logger.warn(
        `Store access denied for user ${user.id}. StoreId: ${storeId}, Authorized stores: [${(user.storeIds ?? []).join(', ')}]`,
      );
      throw new ForbiddenException('You are not authorized for this store');
    }
  }

  // Validate that the request came from the API Gateway
  validateGatewayRequest(headers: Record<string, string | string[]>): void {
    const authSource = this.getHeaderValue(headers, 'x-auth-source');

    if (authSource !== 'api-gateway') {
      this.logger.warn(`Rejected direct access attempt. x-auth-source: "${authSource ?? 'missing'}"`);
      throw new UnauthorizedException(
        'Direct service access not allowed. Requests must go through API Gateway.',
      );
    }

    // Additional security: check for internal network indicators
    const forwardedFor = this.getHeaderValue(headers, 'x-forwarded-for');
    const realIp = this.getHeaderValue(headers, 'x-real-ip');

    // In production, you might want to validate that requests come from known gateway IPs
    // This is a basic check - enhance based on your network setup
    if (!forwardedFor && !realIp) {
      this.logger.warn(
        'Request missing forwarded headers (x-forwarded-for / x-real-ip) — possible direct access attempt',
      );
    }
  }

  // Helper method to get header value (case-insensitive)
  private getHeaderValue(
    headers: Record<string, string | string[]>,
    key: string,
  ): string | undefined {
    const lowerKey = key.toLowerCase();

    // Check exact match first
    if (headers[lowerKey]) {
      const value = headers[lowerKey];
      return Array.isArray(value) ? value[0] : value;
    }

    // Check all headers for case-insensitive match
    for (const [headerKey, headerValue] of Object.entries(headers)) {
      if (headerKey.toLowerCase() === lowerKey) {
        return Array.isArray(headerValue)
          ? headerValue[0]
          : (headerValue as string);
      }
    }

    return undefined;
  }
}
