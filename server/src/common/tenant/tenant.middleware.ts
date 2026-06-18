import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenantService: TenantService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const host = req.hostname || req.headers.host || '';
    const platformDomain = process.env.PLATFORM_DOMAIN || 'localhost:3000';
    const baseDomain = platformDomain.split(':')[0];
    const hostWithoutPort = host.split(':')[0];

    if (hostWithoutPort !== baseDomain && hostWithoutPort !== 'localhost') {
      const subdomain = hostWithoutPort.split('.')[0];
      if (subdomain && subdomain !== 'www') {
        const tenant = await this.tenantService.findBySubdomain(subdomain);
        if (tenant) {
          (req as any).tenant = tenant;
        }
      }
    }

    next();
  }
}
