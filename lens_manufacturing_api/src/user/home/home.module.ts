import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Banner } from '../../models/banner.model';
import { CategoryMaster } from '../../models/category-master.model';
import { CategoryMasterImage } from '../../models/category-master-image.model';
import { HomeService } from './home.service';

@Module({
  imports: [
    SequelizeModule.forFeature([Banner, CategoryMaster, CategoryMasterImage]),
  ],
  providers: [HomeService],
  exports: [HomeService],
})
export class HomeModule {}
