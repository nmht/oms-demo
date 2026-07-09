import { User } from '../schemas/user.schema';

class Role {
  _id: string;
  name: string;
}

// The user profile DTO, extending the base User with a single role based on the hub.
export class UserProfileDto extends User {
  role?: Role;
}
