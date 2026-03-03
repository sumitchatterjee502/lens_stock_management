import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderMaster } from '../../models/order-master.model';
import { OrderDetail } from '../../models/order-detail.model';
import { OrderProduct } from '../../models/order-product.model';
import { Product } from '../../models/product.model';
import { User } from '../../models/user.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      OrderMaster,
      OrderDetail,
      OrderProduct,
      Product,
      User,
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
