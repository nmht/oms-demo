import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class UserSelfOrAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const userId: string | undefined = req.headers['x-user-id'];
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }

    const paramUserId: string | undefined = req.params?.id;
    if (!paramUserId) return true; // Not an id-scoped route

    if (paramUserId !== userId) {
      throw new ForbiddenException('You do not have access to this resource');
    }

    return true;
  }
}
