import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { CategoryMaster } from '../../models/category-master.model';
import { CategoryMasterImage } from '../../models/category-master-image.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';

@Module({
  imports: [
    SequelizeModule.forFeature([CategoryMaster, CategoryMasterImage, SubCategoryMaster]),
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
