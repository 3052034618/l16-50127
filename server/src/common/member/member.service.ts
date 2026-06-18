import { Injectable } from '@nestjs/common';
import { TenantConnectionService } from '../database/tenant-connection.service';
import { MemberProfile } from './member.entity';

@Injectable()
export class MemberService {
  constructor(private readonly tenantConnectionService: TenantConnectionService) {}

  async getMembers(tenantId: string): Promise<MemberProfile[]> {
    const ds = await this.tenantConnectionService.getTenantConnection(tenantId);
    const repo = ds.getRepository(MemberProfile);
    return repo.find();
  }

  async getMember(tenantId: string, userId: string): Promise<MemberProfile | null> {
    const ds = await this.tenantConnectionService.getTenantConnection(tenantId);
    const repo = ds.getRepository(MemberProfile);
    return repo.findOne({ where: { userId } });
  }

  async removeMember(tenantId: string, userId: string): Promise<void> {
    const ds = await this.tenantConnectionService.getTenantConnection(tenantId);
    const repo = ds.getRepository(MemberProfile);
    await repo.delete({ userId });
  }
}
