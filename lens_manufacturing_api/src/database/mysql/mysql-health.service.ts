import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';

export interface HealthCheckResult {
  status: 'up' | 'down';
  message: string;
  timestamp: string;
}

@Injectable()
export class MysqlHealthService {
  constructor(private readonly sequelize: Sequelize) {}

  async check(): Promise<HealthCheckResult> {
    try {
      await this.sequelize.authenticate();
      return {
        status: 'up',
        message: 'MySQL connection is healthy',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'down',
        message: error instanceof Error ? error.message : 'MySQL connection failed',
        timestamp: new Date().toISOString(),
      };
    }
  }
}
