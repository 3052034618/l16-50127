import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { BillingPlan, Invoice, InvoiceItem } from './billing-plan.entity';
import { ApiUsageSummary } from '../metering/api-usage.entity';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([BillingPlan, Invoice, InvoiceItem, ApiUsageSummary]),
    ScheduleModule.forRoot(),
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
