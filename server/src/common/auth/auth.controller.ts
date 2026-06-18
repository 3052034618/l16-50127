import { Controller, Post, Put, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { JwtAuthGuard } from './jwt.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { UserRole, User } from './user.entity';
import { Tenant } from '../tenant/tenant.entity';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterUserDto, @CurrentTenant() tenant: Tenant) {
    const tenantId = tenant?.id;
    const user = await this.authService.register(tenantId, dto);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @Post('invite')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN)
  async invite(
    @Body() dto: InviteMemberDto,
    @CurrentUser() user: User,
    @CurrentTenant() tenant: Tenant,
  ) {
    const invited = await this.authService.inviteMember(tenant.id, dto);
    const { passwordHash, ...result } = invited;
    return result;
  }

  @Put('role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TENANT_ADMIN)
  async assignRole(
    @Body() dto: AssignRoleDto,
    @CurrentTenant() tenant: Tenant,
  ) {
    const updated = await this.authService.assignRole(tenant.id, dto.userId, dto.role);
    const { passwordHash, ...result } = updated;
    return result;
  }
}
