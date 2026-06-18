import { Controller, Get, Post, Param, Query, UseGuards, Body } from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { TenantGuard } from '../guards/tenant.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { Tenant } from '../tenant/tenant.entity';
import { UserRole } from '../auth/user.entity';
import { GenerateInvoiceDto } from './dto/generate-invoice.dto';

@Controller('api/billing')
@UseGuards(JwtAuthGuard, TenantGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  async getInvoices(@CurrentTenant() tenant: Tenant) {
    return this.billingService.getInvoices(tenant.id);
  }

  @Get('invoices/:id')
  async getInvoice(@Param('id') id: string, @CurrentTenant() tenant: Tenant) {
    return this.billingService.getInvoice(tenant.id, id);
  }

  @Get('current')
  async getCurrentBill(@Query('period') period: string, @CurrentTenant() tenant: Tenant) {
    const currentPeriod = period || this.getCurrentPeriod();
    return this.billingService.calculateBill(tenant.id, currentPeriod);
  }

  @Post('settle')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PLATFORM_ADMIN)
  async settle() {
    await this.billingService.settleMonthlyBills();
    return { message: 'Settlement completed' };
  }

  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
