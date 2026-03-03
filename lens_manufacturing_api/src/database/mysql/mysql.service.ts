import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';

@Injectable()
export class MysqlService implements OnModuleDestroy {
  constructor(private readonly sequelize: Sequelize) {}

  getSequelize(): Sequelize {
    return this.sequelize;
  }

  async onModuleDestroy(): Promise<void> {
    await this.sequelize.close();
  }
}
