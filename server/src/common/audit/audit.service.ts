import { Injectable } from '@nestjs/common';
import { TenantConnectionService } from '../database/tenant-connection.service';
import { AuditLog } from './audit-log.entity';
import { AuditQueryDto } from './dto/audit-query.dto';

@Injectable()
export class AuditService {
  constructor(private readonly tenantConnectionService: TenantConnectionService) {}

  async logAction(
    tenantId: string,
    dto: { userId?: string; action: string; resource: string; resourceId?: string; details?: Record<string, any>; ipAddress?: string; userAgent?: string },
  ): Promise<AuditLog> {
    const ds = await this.tenantConnectionService.getTenantConnection(tenantId);
    const repo = ds.getRepository(AuditLog);
    const log = new AuditLog();
    log.tenantId = tenantId;
    log.userId = dto.userId || null;
    log.action = dto.action;
    log.resource = dto.resource;
    log.resourceId = dto.resourceId || null;
    log.details = dto.details || null;
    log.ipAddress = dto.ipAddress || null;
    log.userAgent = dto.userAgent || null;
    return repo.save(log);
  }

  async getAuditLogs(tenantId: string, filters: AuditQueryDto): Promise<{ data: AuditLog[]; total: number; page: number; limit: number }> {
    const ds = await this.tenantConnectionService.getTenantConnection(tenantId);
    const repo = ds.getRepository(AuditLog);
    const page = filters.page || 1;
    const limit = filters.limit || 20;

    const qb = repo.createQueryBuilder('log').where('log.tenantId = :tenantId', { tenantId });

    if (filters.userId) {
      qb.andWhere('log.userId = :userId', { userId: filters.userId });
    }
    if (filters.action) {
      qb.andWhere('log.action = :action', { action: filters.action });
    }
    if (filters.resource) {
      qb.andWhere('log.resource = :resource', { resource: filters.resource });
    }
    if (filters.dateFrom) {
      qb.andWhere('log.timestamp >= :dateFrom', { dateFrom: filters.dateFrom });
    }
    if (filters.dateTo) {
      qb.andWhere('log.timestamp <= :dateTo', { dateTo: filters.dateTo });
    }

    qb.orderBy('log.timestamp', 'DESC');
    const total = await qb.getCount();
    const data = await qb.skip((page - 1) * limit).take(limit).getMany();

    return { data, total, page, limit };
  }
}
