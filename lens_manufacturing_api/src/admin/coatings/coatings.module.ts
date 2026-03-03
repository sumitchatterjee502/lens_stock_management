import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CoatingsController } from './coatings.controller';
import { CoatingsService } from './coatings.service';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';

@Module({
  imports: [SequelizeModule.forFeature([CoatingMaster, SubCategoryMaster])],
  controllers: [CoatingsController],
  providers: [CoatingsService],
  exports: [CoatingsService],
})
export class CoatingsModule {}
