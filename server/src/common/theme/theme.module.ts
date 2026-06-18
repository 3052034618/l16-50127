import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { ThemeConfig } from './theme-config.entity';
import { ThemeService } from './theme.service';
import { ThemeController } from './theme.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ThemeConfig]),
    MulterModule.register({
      dest: './uploads/logos',
    }),
  ],
  controllers: [ThemeController],
  providers: [ThemeService],
  exports: [ThemeService],
})
export class ThemeModule {}
