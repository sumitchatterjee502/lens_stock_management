import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartMaster } from '../../models/cart-master.model';
import { CartDetail } from '../../models/cart-detail.model';
import { CartProduct } from '../../models/cart-product.model';
import { Product } from '../../models/product.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      CartMaster,
      CartDetail,
      CartProduct,
      Product,
      SubCategoryMaster,
    ]),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
