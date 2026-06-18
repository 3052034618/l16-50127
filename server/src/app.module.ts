import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { TenantModule } from './common/tenant/tenant.module';
import { AuthModule } from './common/auth/auth.module';
import { MemberModule } from './common/member/member.module';
import { MeteringModule } from './common/metering/metering.module';
import { BillingModule } from './common/billing/billing.module';
import { ThemeModule } from './common/theme/theme.module';
import { AuditModule } from './common/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        autoLoadEntities: true,
        synchronize: true,
        logging: false,
      }),
    }),
    TenantModule,
    AuthModule,
    MemberModule,
    MeteringModule,
    BillingModule,
    ThemeModule,
    AuditModule,
  ],
})
export class AppModule {}
