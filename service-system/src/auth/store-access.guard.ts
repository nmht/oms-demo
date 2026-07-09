import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../modules/users/schemas/user.schema';

@Injectable()
export class StoreAccessGuard implements CanActivate {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const userId: string | undefined = req.headers['x-user-id'];
    if (!userId) {
      throw new UnauthorizedException('Missing user context');
    }

    // Optional admin bypass via header set by the gateway
    const userRole = (req.headers['x-user-role'] || '')
      .toString()
      .toLowerCase();
    if (userRole === 'admin') return true;

    const storeId: string | undefined = req.params?.id;
    if (!storeId) return true; // Not an id-scoped route

    if (!Types.ObjectId.isValid(storeId)) {
      throw new ForbiddenException('Invalid resource');
    }

    const owns = await this.userModel.exists({
      _id: userId,
      'assigned_stores.store_id': new Types.ObjectId(storeId),
    });

    if (!owns) {
      throw new ForbiddenException('You do not have access to this store');
    }

    return true;
  }
}
