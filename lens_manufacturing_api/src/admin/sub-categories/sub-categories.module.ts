import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SubCategoriesController } from './sub-categories.controller';
import { SubCategoriesService } from './sub-categories.service';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { CategoryMaster } from '../../models/category-master.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      SubCategoryMaster,
      CategoryMaster,
      CoatingMaster,
      SubCatImage,
    ]),
  ],
  controllers: [SubCategoriesController],
  providers: [SubCategoriesService],
  exports: [SubCategoriesService],
})
export class SubCategoriesModule {}
