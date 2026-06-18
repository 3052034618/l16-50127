import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { Tenant } from '../tenant/tenant.entity';
import { MemberProfile } from '../member/member.entity';
import { AuditLog } from '../audit/audit-log.entity';

@Injectable()
export class TenantConnectionService {
  private readonly connections: Map<string, DataSource> = new Map();

  constructor(private readonly configService: ConfigService) {}

  async getTenantConnection(tenantId: string): Promise<DataSource> {
    const existing = this.connections.get(tenantId);
    if (existing && existing.isInitialized) {
      return existing;
    }

    const schemaName = `tenant_${tenantId.replace(/-/g, '_')}`;
    const dataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get('database.host'),
      port: this.configService.get('database.port'),
      username: this.configService.get('database.username'),
      password: this.configService.get('database.password'),
      database: this.configService.get('database.database'),
      schema: schemaName,
      entities: [MemberProfile, AuditLog],
      synchronize: true,
    } as DataSourceOptions);

    await dataSource.initialize();
    this.connections.set(tenantId, dataSource);
    return dataSource;
  }

  async createTenantSchema(tenantId: string): Promise<void> {
    const schemaName = `tenant_${tenantId.replace(/-/g, '_')}`;
    const mainDataSource = new DataSource({
      type: 'postgres',
      host: this.configService.get('database.host'),
      port: this.configService.get('database.port'),
      username: this.configService.get('database.username'),
      password: this.configService.get('database.password'),
      database: this.configService.get('database.database'),
    } as DataSourceOptions);

    await mainDataSource.initialize();
    await mainDataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
    await mainDataSource.destroy();

    const tenantDs = await this.getTenantConnection(tenantId);
    await tenantDs.synchronize();
  }
}
