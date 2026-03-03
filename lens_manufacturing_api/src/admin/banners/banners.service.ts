import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Banner } from '../../models/banner.model';
import { Admin } from '../../models/admin.model';
import { UpdateBannerDto } from './dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class BannersService {
  private readonly uploadDir = 'uploads/banners';

  constructor(
    @InjectModel(Banner)
    private readonly bannerModel: typeof Banner,
  ) {}

  async create(
    file: Express.Multer.File,
    adminId: number,
    status?: boolean,
  ): Promise<Banner> {
    if (!file) {
      throw new BadRequestException('Banner image is required');
    }

    const imagePath = process.env.BASE_URL + `/${this.uploadDir}/${file.filename}`;

    const banner = await this.bannerModel.create({
      image: imagePath,
      status: status !== undefined ? status : true,
      createdBy: adminId,
      updatedBy: adminId,
    });

    return this.findOne(banner.id);
  }

  async findAll(): Promise<Banner[]> {
    return this.bannerModel.findAll({
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: number): Promise<Banner> {
    const banner = await this.bannerModel.findByPk(id, {
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    return banner;
  }

  async update(
    id: number,
    updateBannerDto: UpdateBannerDto,
    adminId: number,
    file?: Express.Multer.File,
  ): Promise<Banner> {
    const banner = await this.bannerModel.findByPk(id);

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const updateData: Partial<Banner> = {
      ...updateBannerDto,
      updatedBy: adminId,
    };

    if (file) {
      const oldImagePath = path.join(process.cwd(), banner.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }

      updateData.image = process.env.BASE_URL + `/${this.uploadDir}/${file.filename}`;
    }

    await banner.update(updateData);

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const banner = await this.bannerModel.findByPk(id);

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const imagePath = path.join(process.cwd(), banner.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await banner.destroy();
  }
}
