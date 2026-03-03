import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProductsController } from './products.controller';
import {ProductsController as UserProductsController} from '../../user/products/products.controller';
import { ProductsService } from './products.service';
import { Product } from '../../models/product.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { CategoryMaster } from '../../models/category-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { PriceChangeLog } from '../../models/price-change-log.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      Product,
      CoatingMaster,
      CategoryMaster,
      SubCategoryMaster,
      SubCatImage,
      PriceChangeLog,
    ]),
  ],
  controllers: [ProductsController, UserProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
