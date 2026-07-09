import { Module } from '@nestjs/common';
import { RbacController } from './rbac.controller';
import { RbacService } from './rbac.service';
import {
  UsersModule,
  RolesModule,
  PermissionsModule,
  UserRolesModule,
  RolePermissionsModule,
} from '../modules';

@Module({
  imports: [
    UsersModule,
    RolesModule,
    PermissionsModule,
    UserRolesModule,
    RolePermissionsModule,
  ],
  controllers: [RbacController],
  providers: [RbacService],
  exports: [RbacService],
})
export class RbacModule {}
