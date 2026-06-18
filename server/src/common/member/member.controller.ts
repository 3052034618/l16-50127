import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { MemberService } from './member.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { TenantGuard } from '../guards/tenant.guard';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { Tenant } from '../tenant/tenant.entity';

@Controller('api/members')
@UseGuards(JwtAuthGuard, TenantGuard)
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get()
  async findAll(@CurrentTenant() tenant: Tenant) {
    return this.memberService.getMembers(tenant.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentTenant() tenant: Tenant) {
    return this.memberService.getMember(tenant.id, id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentTenant() tenant: Tenant) {
    await this.memberService.removeMember(tenant.id, id);
    return { deleted: true };
  }
}
