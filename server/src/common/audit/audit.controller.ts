import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { TenantGuard } from '../guards/tenant.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { Tenant } from '../tenant/tenant.entity';
import { UserRole } from '../auth/user.entity';
import { AuditQueryDto } from './dto/audit-query.dto';

@Controller('api/audit-logs')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Roles(UserRole.TENANT_ADMIN)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  async getAuditLogs(@CurrentTenant() tenant: Tenant, @Query() filters: AuditQueryDto) {
    return this.auditService.getAuditLogs(tenant.id, filters);
  }
}
