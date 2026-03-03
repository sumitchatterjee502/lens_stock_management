import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CategoryMaster } from '../../models/category-master.model';
import { CategoryMasterImage, CategoryMasterImageStatus } from '../../models/category-master-image.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { Admin } from '../../models/admin.model';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';
import * as fs from 'fs';
import * as path from 'path';

const CATEGORY_IMAGES_UPLOAD_DIR = 'uploads/categories';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(CategoryMaster)
    private readonly categoryModel: typeof CategoryMaster,
    @InjectModel(CategoryMasterImage)
    private readonly categoryMasterImageModel: typeof CategoryMasterImage,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
    adminId: number,
    files: Express.Multer.File[] = [],
  ): Promise<CategoryMaster> {
    const { code, name, status } = createCategoryDto;

    const existingCategory = await this.categoryModel.findOne({ where: { code } });
    if (existingCategory) {
      throw new ConflictException('Category code already exists');
    }

    const statusData: boolean = status == 1 ? true : false;
    const category = await this.categoryModel.create({
      name,
      code,
      status: statusData,
      createdBy: adminId,
      updatedBy: adminId,
    });

    if (files?.length) {
      await this.categoryMasterImageModel.bulkCreate(
        files.map((file) => ({
          categoryId: category.id,
          image: process.env.BASE_URL + `/${CATEGORY_IMAGES_UPLOAD_DIR}/${file.filename}`,
          status: CategoryMasterImageStatus.ACTIVE,
          createdBy: adminId,
          updatedBy: adminId,
        })),
      );
    }

    return this.findOne(category.id);
  }

  async findAll(): Promise<CategoryMaster[]> {
    return this.categoryModel.findAll({
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
        { model: CategoryMasterImage, as: 'images', attributes: ['id', 'image', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: number): Promise<CategoryMaster> {
    const category = await this.categoryModel.findByPk(id, {
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
        { model: CategoryMasterImage, as: 'images', attributes: ['id', 'image', 'status'] },
      ],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
    adminId: number,
    files: Express.Multer.File[] = [],
  ): Promise<CategoryMaster> {
    const category = await this.categoryModel.findByPk(id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const { code } = updateCategoryDto;

    if (code && code !== category.code) {
      const existingCategory = await this.categoryModel.findOne({ where: { code } });
      if (existingCategory) {
        throw new ConflictException('Category code already exists');
      }
    }

    await category.update({
      ...updateCategoryDto,
      updatedBy: adminId,
    });

    // Replace existing images if files are provided
    if (files?.length) {
      // Get existing images
      const existingImages = await this.categoryMasterImageModel.findAll({
        where: { categoryId: id },
      });

      // Delete physical files
      for (const image of existingImages) {
        try {
          // Extract relative path (remove BASE_URL if present)
          let imagePath = image.image;
          if (process.env.BASE_URL && imagePath.startsWith(process.env.BASE_URL)) {
            imagePath = imagePath.replace(process.env.BASE_URL, '').replace(/^\//, '');
          }
          const fullPath = path.join(process.cwd(), imagePath);
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
          }
        } catch (error) {
          // Log error but continue with deletion
          console.error(`Failed to delete file: ${image.image}`, error);
        }
      }

      // Delete existing images from database
      await this.categoryMasterImageModel.destroy({
        where: { categoryId: id },
      });

      // Add new images
      await this.categoryMasterImageModel.bulkCreate(
        files.map((file) => ({
          categoryId: category.id,
          image: process.env.BASE_URL + `/${CATEGORY_IMAGES_UPLOAD_DIR}/${file.filename}`,
          status: CategoryMasterImageStatus.ACTIVE,
          createdBy: adminId,
          updatedBy: adminId,
        })),
      );
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const category = await this.categoryModel.findByPk(id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const subCategoryCount = await this.subCategoryModel.count({
      where: { categoryId: id },
    });

    if (subCategoryCount > 0) {
      throw new BadRequestException(
        'Cannot delete category that has sub-categories. Remove sub-categories first.',
      );
    }

    await category.destroy();
  }
}
