import { SetMetadata } from '@nestjs/common';

export const RESOURCE_KEY = 'resource';

/**
 * Marks a controller as handling a specific resource domain.
 * Used by GatewayAuthGuard to auto-infer required permissions
 * (e.g., store.{resource}.read).
 *
 * @param resource The name of the resource (e.g., 'products', 'orders')
 */
export const Resource = (resource: string) => SetMetadata(RESOURCE_KEY, resource);
