import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiUsage, ApiUsageSummary } from './api-usage.entity';
import { MeteringService } from './metering.service';
import { MeteringController } from './metering.controller';
import { MeteringMiddleware } from './metering.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([ApiUsage, ApiUsageSummary])],
  controllers: [MeteringController],
  providers: [MeteringService],
  exports: [MeteringService],
})
export class MeteringModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(MeteringMiddleware)
      .exclude('api/auth/login', 'api/tenants/register')
      .forRoutes('*');
  }
}
