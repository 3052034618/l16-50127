import { IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { UserRole } from '../user.entity';

export class AssignRoleDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsEnum(UserRole)
  role: UserRole;
}
