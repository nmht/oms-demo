import { IsMongoId } from 'class-validator';

export class CreateUserRoleDto {
  @IsMongoId()
  user_id: string;

  @IsMongoId()
  role_id: string;
}
