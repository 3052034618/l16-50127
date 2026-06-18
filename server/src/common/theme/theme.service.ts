import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ThemeConfig } from './theme-config.entity';

@Injectable()
export class ThemeService {
  constructor(
    @InjectRepository(ThemeConfig)
    private readonly themeRepo: Repository<ThemeConfig>,
  ) {}

  async getTheme(tenantId: string): Promise<ThemeConfig | null> {
    let config = await this.themeRepo.findOne({ where: { tenantId } });
    if (!config) {
      config = this.themeRepo.create({
        id: uuidv4(),
        tenantId,
        primaryColor: '#1890ff',
        secondaryColor: '#001529',
      });
      config = await this.themeRepo.save(config);
    }
    return config;
  }

  async updateTheme(tenantId: string, dto: Partial<ThemeConfig>): Promise<ThemeConfig> {
    let config = await this.themeRepo.findOne({ where: { tenantId } });
    if (!config) {
      config = this.themeRepo.create({
        id: uuidv4(),
        tenantId,
        ...dto,
      });
    } else {
      Object.assign(config, dto);
    }
    return this.themeRepo.save(config);
  }

  async uploadLogo(tenantId: string, file: Express.Multer.File): Promise<ThemeConfig> {
    const logoUrl = `/uploads/logos/${tenantId}/${file.filename}`;
    return this.updateTheme(tenantId, { logoUrl });
  }
}
