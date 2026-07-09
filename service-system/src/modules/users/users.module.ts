import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UsersController } from './users.controller';
import { UsersEventsController } from './users.event.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './schemas/user.schema';
import {
  UserRole,
  UserRoleSchema,
} from '../user-roles/schemas/user-role.schema';
import { Store, StoreSchema } from '../stores/schemas/store.schema';
import { Page, PageSchema } from '../pages/schemas/page.schema';
import { Hub, HubSchema } from '../hubs/schemas/hub.schema';

import { ApisModule } from '../../apis/apis.module';
import { RolesModule } from '../roles/roles.module';
import { StoresModule } from '../stores/stores.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserRole.name, schema: UserRoleSchema },
      { name: Store.name, schema: StoreSchema },
      { name: Page.name, schema: PageSchema },
      { name: Hub.name, schema: HubSchema },
    ]),

    ApisModule,
    RolesModule,
    StoresModule,
  ],
  controllers: [UsersController, UsersEventsController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
