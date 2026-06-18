import { IsEmail, IsEnum } from 'class-validator';
import { UserRole } from '../user.entity';

export class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(UserRole)
  role: UserRole;
}
