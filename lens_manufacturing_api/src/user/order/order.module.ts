import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrderMaster } from '../../models/order-master.model';
import { OrderDetail } from '../../models/order-detail.model';
import { OrderProduct } from '../../models/order-product.model';
import { CartMaster } from '../../models/cart-master.model';
import { CartDetail } from '../../models/cart-detail.model';
import { CartProduct } from '../../models/cart-product.model';
import { Product } from '../../models/product.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      OrderMaster,
      OrderDetail,
      OrderProduct,
      CartMaster,
      CartDetail,
      CartProduct,
      Product,
    ]),
  ],
  controllers: [OrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
