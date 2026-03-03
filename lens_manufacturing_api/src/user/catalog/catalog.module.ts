import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule } from '@nestjs/config';
import { CategoryMaster } from '../../models/category-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { Product } from '../../models/product.model';
import { Banner } from '../../models/banner.model';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  imports: [
    ConfigModule,
    SequelizeModule.forFeature([
      CategoryMaster,
      SubCategoryMaster,
      CoatingMaster,
      SubCatImage,
      Product,
      Banner,
    ]),
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
