import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PriceChangeLogsController } from './price-change-logs.controller';
import { PriceChangeLogsService } from './price-change-logs.service';
import { PriceChangeLog } from '../../models/price-change-log.model';
import { Product } from '../../models/product.model';

@Module({
  imports: [SequelizeModule.forFeature([PriceChangeLog, Product])],
  controllers: [PriceChangeLogsController],
  providers: [PriceChangeLogsService],
  exports: [PriceChangeLogsService],
})
export class PriceChangeLogsModule {}
