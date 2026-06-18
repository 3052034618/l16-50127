import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { MeteringService } from './metering.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { TenantGuard } from '../guards/tenant.guard';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { Tenant } from '../tenant/tenant.entity';

@Controller('api/metering')
@UseGuards(JwtAuthGuard, TenantGuard)
export class MeteringController {
  constructor(private readonly meteringService: MeteringService) {}

  @Get('usage')
  async getUsage(
    @Query('period') period: string,
    @CurrentTenant() tenant: Tenant,
  ) {
    const currentPeriod = period || this.getCurrentPeriod();
    return this.meteringService.getUsageSummary(tenant.id, currentPeriod);
  }

  @Get('quota')
  async checkQuota(@CurrentTenant() tenant: Tenant) {
    return this.meteringService.checkQuota(tenant.id);
  }

  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
