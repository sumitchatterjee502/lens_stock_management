import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { Admin } from '../../models/admin.model';
import { CreateSubCatImageDto, UpdateSubCatImageDto } from './dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SubCatImagesService {
  private readonly uploadDir = 'uploads/sub-categories';

  constructor(
    @InjectModel(SubCatImage)
    private readonly subCatImageModel: typeof SubCatImage,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
  ) {
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    const fullPath = path.join(process.cwd(), this.uploadDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  }

  async create(
    createSubCatImageDto: CreateSubCatImageDto,
    file: Express.Multer.File,
    adminId: number,
  ): Promise<SubCatImage> {
    const { subCategoryId, isPrimary } = createSubCatImageDto;

    const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
    if (!subCategory) {
      throw new BadRequestException('Sub-category not found');
    }

    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const imagePath = process.env.BASE_URL + `/${this.uploadDir}/${file.filename}`;
    console.log(imagePath);

    if (isPrimary) {
      await this.subCatImageModel.update(
        { isPrimary: false },
        { where: { subCategoryId } },
      );
    }

    const image = await this.subCatImageModel.create({
      ...createSubCatImageDto,
      image: imagePath,
      createdBy: adminId,
      updatedBy: adminId,
    } as SubCatImage);

    return this.findOne(image.id);
  }

  async findAll(subCategoryId?: number): Promise<SubCatImage[]> {
    const where: Record<string, unknown> = {};
    if (subCategoryId) {
      where.subCategoryId = subCategoryId;
    }

    return this.subCatImageModel.findAll({
      where,
      include: [
        { model: SubCategoryMaster, attributes: ['id', 'name', 'code'] },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
      order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']],
    });
  }

  async findOne(id: number): Promise<SubCatImage> {
    const image = await this.subCatImageModel.findByPk(id, {
      include: [
        { model: SubCategoryMaster, attributes: ['id', 'name', 'code'] },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    return image;
  }

  async update(
    id: number,
    updateSubCatImageDto: UpdateSubCatImageDto,
    adminId: number,
    file?: Express.Multer.File,
  ): Promise<SubCatImage> {
    const image = await this.subCatImageModel.findByPk(id);

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    const { subCategoryId, isPrimary } = updateSubCatImageDto;

    if (subCategoryId) {
      const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
      if (!subCategory) {
        throw new BadRequestException('Sub-category not found');
      }
    }

    if (isPrimary) {
      await this.subCatImageModel.update(
        { isPrimary: false },
        { where: { subCategoryId: subCategoryId || image.subCategoryId } },
      );
    }

    const updateData: Partial<SubCatImage> = {
      ...updateSubCatImageDto,
      updatedBy: adminId,
    };

    if (file) {
      const oldImagePath = path.join(process.cwd(), image.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }

      updateData.image = `${this.uploadDir}/${file.filename}`;
    }

    await image.update(updateData);

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const image = await this.subCatImageModel.findByPk(id);

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    const imagePath = path.join(process.cwd(), image.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await image.destroy();
  }

  async setPrimary(id: number, adminId: number): Promise<SubCatImage> {
    const image = await this.subCatImageModel.findByPk(id);

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    await this.subCatImageModel.update(
      { isPrimary: false },
      { where: { subCategoryId: image.subCategoryId } },
    );

    await image.update({
      isPrimary: true,
      updatedBy: adminId,
    });

    return this.findOne(id);
  }
}
