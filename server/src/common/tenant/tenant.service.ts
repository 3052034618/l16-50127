import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant, TenantPlan, TenantStatus } from './tenant.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepo: Repository<Tenant>,
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  async createTenant(dto: RegisterTenantDto): Promise<Tenant> {
    const schemaName = `tenant_${dto.slug}`;
    const tenant = this.tenantRepo.create({
      id: uuidv4(),
      name: dto.name,
      slug: dto.slug,
      subdomain: dto.subdomain,
      schemaName,
      plan: TenantPlan.FREE,
      status: TenantStatus.ACTIVE,
    });
    const saved = await this.tenantRepo.save(tenant);
    await this.tenantConnectionService.createTenantSchema(saved.id);
    return saved;
  }

  async findBySubdomain(subdomain: string): Promise<Tenant | null> {
    return this.tenantRepo.findOne({ where: { subdomain } });
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.tenantRepo.findOne({ where: { id } });
  }

  async updateTenant(id: string, dto: UpdateTenantDto): Promise<Tenant | null> {
    await this.tenantRepo.update(id, dto);
    return this.tenantRepo.findOne({ where: { id } });
  }

  async bindSubdomain(id: string, subdomain: string): Promise<Tenant | null> {
    await this.tenantRepo.update(id, { subdomain });
    return this.tenantRepo.findOne({ where: { id } });
  }
}
