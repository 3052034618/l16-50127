import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from './audit.service';
import { Request } from 'express';

const AUDITED_METHODS: Record<string, string> = {
  POST: 'create',
  PUT: 'update',
  PATCH: 'update',
  DELETE: 'delete',
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const method = request.method;
    const action = AUDITED_METHODS[method];

    if (!action) {
      return next.handle();
    }

    const tenant = (request as any).tenant;
    const user = (request as any).user;

    if (!tenant) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(() => {
        this.auditService
          .logAction(tenant.id, {
            userId: user?.id,
            action,
            resource: request.route?.path || request.originalUrl,
            resourceId: typeof request.params?.id === 'string' ? request.params.id : undefined,
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'],
          })
          .catch(() => {});
      }),
    );
  }
}
