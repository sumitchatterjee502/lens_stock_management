import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BannersController } from './banners.controller';
import { BannersService } from './banners.service';
import { Banner } from '../../models/banner.model';

@Module({
  imports: [SequelizeModule.forFeature([Banner])],
  controllers: [BannersController],
  providers: [BannersService],
  exports: [BannersService],
})
export class BannersModule {}
