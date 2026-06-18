import { Controller, Get, Put, Post, Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ThemeService } from './theme.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { TenantGuard } from '../guards/tenant.guard';
import { CurrentTenant } from '../decorators/current-tenant.decorator';
import { Tenant } from '../tenant/tenant.entity';
import { ThemeConfig } from './theme-config.entity';

@Controller('api/theme')
export class ThemeController {
  constructor(private readonly themeService: ThemeService) {}

  @Get()
  async getTheme(@CurrentTenant() tenant: Tenant) {
    return this.themeService.getTheme(tenant.id);
  }

  @Put()
  @UseGuards(JwtAuthGuard, TenantGuard)
  async updateTheme(
    @Body() dto: Partial<ThemeConfig>,
    @CurrentTenant() tenant: Tenant,
  ) {
    return this.themeService.updateTheme(tenant.id, dto);
  }

  @Post('logo')
  @UseGuards(JwtAuthGuard, TenantGuard)
  @UseInterceptors(FileInterceptor('logo', {
    storage: diskStorage({
      destination: './uploads/logos',
      filename: (req: any, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        const tenant = req.tenant as Tenant;
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${tenant.id}-${uniqueSuffix}${file.originalname.substring(file.originalname.lastIndexOf('.'))}`);
      },
    }),
  }))
  async uploadLogo(
    @UploadedFile() file: Express.Multer.File,
    @CurrentTenant() tenant: Tenant,
  ) {
    return this.themeService.uploadLogo(tenant.id, file);
  }
}
