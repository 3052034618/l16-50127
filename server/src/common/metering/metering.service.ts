import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { ApiUsage, ApiUsageSummary } from './api-usage.entity';

@Injectable()
export class MeteringService {
  constructor(
    @InjectRepository(ApiUsage)
    private readonly apiUsageRepo: Repository<ApiUsage>,
    @InjectRepository(ApiUsageSummary)
    private readonly summaryRepo: Repository<ApiUsageSummary>,
    private readonly configService: ConfigService,
  ) {}

  async recordUsage(tenantId: string, endpoint: string, method: string, status: number): Promise<void> {
    const usage = this.apiUsageRepo.create({
      id: uuidv4(),
      tenantId,
      endpoint,
      method,
      timestamp: new Date(),
      responseStatus: status,
    });
    await this.apiUsageRepo.save(usage);

    const period = this.getCurrentPeriod();
    let summary = await this.summaryRepo.findOne({ where: { tenantId, period } });
    if (!summary) {
      summary = this.summaryRepo.create({
        id: uuidv4(),
        tenantId,
        period,
        totalCalls: 0,
      });
    }
    summary.totalCalls += 1;
    await this.summaryRepo.save(summary);
  }

  async getUsageSummary(tenantId: string, period: string): Promise<ApiUsageSummary | null> {
    return this.summaryRepo.findOne({ where: { tenantId, period } });
  }

  async checkQuota(tenantId: string): Promise<{ withinQuota: boolean; usage: number; quota: number }> {
    const period = this.getCurrentPeriod();
    const summary = await this.summaryRepo.findOne({ where: { tenantId, period } });
    const freeQuota = this.configService.get<number>('freeQuota') || 1000;
    const usage = summary?.totalCalls || 0;
    return {
      withinQuota: usage <= freeQuota,
      usage,
      quota: freeQuota,
    };
  }

  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
