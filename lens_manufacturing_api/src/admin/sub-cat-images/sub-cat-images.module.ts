import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SubCatImagesController } from './sub-cat-images.controller';
import { SubCatImagesService } from './sub-cat-images.service';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';

@Module({
  imports: [SequelizeModule.forFeature([SubCatImage, SubCategoryMaster])],
  controllers: [SubCatImagesController],
  providers: [SubCatImagesService],
  exports: [SubCatImagesService],
})
export class SubCatImagesModule {}
