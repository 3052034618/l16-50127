import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MeteringService } from './metering.service';

@Injectable()
export class MeteringMiddleware implements NestMiddleware {
  constructor(private readonly meteringService: MeteringService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const tenant = (req as any).tenant;
    if (!tenant) {
      return next();
    }

    res.on('finish', () => {
      const endpoint = req.originalUrl;
      const method = req.method;
      const status = res.statusCode;
      this.meteringService.recordUsage(tenant.id, endpoint, method, status).catch(() => {});
    });

    next();
  }
}
