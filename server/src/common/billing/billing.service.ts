import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { v4 as uuidv4 } from 'uuid';
import { BillingPlan, Invoice, InvoiceItem, InvoiceStatus } from './billing-plan.entity';
import { ApiUsageSummary } from '../metering/api-usage.entity';

const DEFAULT_TIERS = [
  { from: 0, to: 10000, pricePerUnit: 0.01 },
  { from: 10001, to: 50000, pricePerUnit: 0.008 },
  { from: 50001, to: Infinity, pricePerUnit: 0.005 },
];

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(BillingPlan)
    private readonly planRepo: Repository<BillingPlan>,
    @InjectRepository(Invoice)
    private readonly invoiceRepo: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private readonly itemRepo: Repository<InvoiceItem>,
    @InjectRepository(ApiUsageSummary)
    private readonly summaryRepo: Repository<ApiUsageSummary>,
    private readonly configService: ConfigService,
  ) {}

  async calculateBill(tenantId: string, period: string): Promise<{ totalCalls: number; freeQuotaUsed: number; billableCalls: number; amount: number; items: InvoiceItem[] }> {
    const freeQuota = this.configService.get<number>('freeQuota') || 1000;
    const summary = await this.summaryRepo.findOne({ where: { tenantId, period } });
    const totalCalls = summary?.totalCalls || 0;

    const freeQuotaUsed = Math.min(totalCalls, freeQuota);
    const billableCalls = Math.max(totalCalls - freeQuota, 0);

    const items: InvoiceItem[] = [];
    let remaining = billableCalls;
    let totalAmount = 0;

    const tiers = DEFAULT_TIERS;

    for (const tier of tiers) {
      if (remaining <= 0) break;
      const tierRange = tier.to === Infinity ? remaining : tier.to - tier.from + 1;
      const callsInTier = Math.min(remaining, tierRange);
      const tierAmount = callsInTier * tier.pricePerUnit;

      items.push(
        this.itemRepo.create({
          id: uuidv4(),
          invoiceId: '',
          description: `${tier.from} - ${tier.to === Infinity ? '+' : tier.to} calls`,
          quantity: callsInTier,
          unitPrice: tier.pricePerUnit,
          amount: parseFloat(tierAmount.toFixed(2)),
        }),
      );

      totalAmount += tierAmount;
      remaining -= callsInTier;
    }

    return {
      totalCalls,
      freeQuotaUsed,
      billableCalls,
      amount: parseFloat(totalAmount.toFixed(2)),
      items,
    };
  }

  async generateInvoice(tenantId: string, period: string): Promise<Invoice> {
    const existing = await this.invoiceRepo.findOne({ where: { tenantId, period } });
    if (existing) {
      return existing;
    }

    const bill = await this.calculateBill(tenantId, period);

    const invoice = this.invoiceRepo.create({
      id: uuidv4(),
      tenantId,
      period,
      totalCalls: bill.totalCalls,
      freeQuotaUsed: bill.freeQuotaUsed,
      billableCalls: bill.billableCalls,
      amount: bill.amount,
      status: InvoiceStatus.PENDING,
    });

    const savedInvoice = await this.invoiceRepo.save(invoice);

    for (const item of bill.items) {
      item.invoiceId = savedInvoice.id;
      await this.itemRepo.save(item);
    }

    return savedInvoice;
  }

  async getInvoices(tenantId: string): Promise<Invoice[]> {
    return this.invoiceRepo.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async getInvoice(tenantId: string, invoiceId: string): Promise<{ invoice: Invoice | null; items: InvoiceItem[] }> {
    const invoice = await this.invoiceRepo.findOne({ where: { id: invoiceId, tenantId } });
    const items = await this.itemRepo.find({ where: { invoiceId } });
    return { invoice, items };
  }

  @Cron('0 0 1 * *')
  async settleMonthlyBills(): Promise<void> {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const period = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`;

    const summaries = await this.summaryRepo.find({ where: { period } });
    for (const summary of summaries) {
      await this.generateInvoice(summary.tenantId, period);
    }

    const overdueInvoices = await this.invoiceRepo.find({
      where: { status: InvoiceStatus.PENDING },
    });
    for (const invoice of overdueInvoices) {
      const invoiceDate = new Date(invoice.createdAt);
      const daysSinceCreation = Math.floor((now.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceCreation > 30) {
        invoice.status = InvoiceStatus.OVERDUE;
        await this.invoiceRepo.save(invoice);
      }
    }
  }
}
