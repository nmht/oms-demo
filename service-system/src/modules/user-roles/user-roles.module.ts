import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserRole, UserRoleSchema } from './schemas/user-role.schema';
import { UserRolesController } from './user-roles.controller';
import { UserRolesService } from './user-roles.service';
import { RolesModule } from '../roles/roles.module';
import { UsersModule } from '../users/users.module';
import { HubsModule } from '../hubs/hubs.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserRole.name, schema: UserRoleSchema },
    ]),
    RolesModule,
    UsersModule,
    HubsModule,
  ],
  controllers: [UserRolesController],
  providers: [UserRolesService],
  exports: [UserRolesService],
})
export class UserRolesModule {}
