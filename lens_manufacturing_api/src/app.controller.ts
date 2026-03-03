import { Controller, Get } from '@nestjs/common';
import { MysqlHealthService } from './database/mysql/mysql-health.service';

@Controller()
export class AppController {
  constructor(private readonly mysqlHealthService: MysqlHealthService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      name: 'Lens Manufacturing API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('health')
  async getDetailedHealth() {
    const dbHealth = await this.mysqlHealthService.check();
    return {
      status: dbHealth.status === 'up' ? 'ok' : 'error',
      name: 'Lens Manufacturing API',
      version: '1.0.0',
      database: dbHealth,
      timestamp: new Date().toISOString(),
    };
  }
}
