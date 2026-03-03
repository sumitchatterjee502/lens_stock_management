import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { CategoryMaster } from '../../models/category-master.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { Admin } from '../../models/admin.model';
import { CreateSubCategoryDto, UpdateSubCategoryDto } from './dto';

@Injectable()
export class SubCategoriesService {
  constructor(
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
    @InjectModel(CategoryMaster)
    private readonly categoryModel: typeof CategoryMaster,
    @InjectModel(CoatingMaster)
    private readonly coatingModel: typeof CoatingMaster,
    @InjectModel(SubCatImage)
    private readonly subCatImageModel: typeof SubCatImage,
  ) {}

  async create(createSubCategoryDto: CreateSubCategoryDto, adminId: number): Promise<SubCategoryMaster> {
    const { code, categoryId, coatingId } = createSubCategoryDto;

    const existingSubCategory = await this.subCategoryModel.findOne({ where: { code } });
    if (existingSubCategory) {
      throw new ConflictException('Sub-category code already exists');
    }

    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const coating = await this.coatingModel.findByPk(coatingId);
    if (!coating) {
      throw new BadRequestException('Coating not found');
    }

    const subCategory = await this.subCategoryModel.create({
      ...createSubCategoryDto,
      createdBy: adminId,
      updatedBy: adminId,
    } as SubCategoryMaster);

    return this.findOne(subCategory.id);
  }

  async findAll(): Promise<SubCategoryMaster[]> {
    return this.subCategoryModel.findAll({
      include: [
        { model: CategoryMaster, attributes: ['id', 'name', 'code'] },
        { model: CoatingMaster, attributes: ['id', 'name', 'code'] },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
        { model: SubCatImage, attributes: ['id', 'image', 'isPrimary', 'sortOrder'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: number): Promise<SubCategoryMaster> {
    const subCategory = await this.subCategoryModel.findByPk(id, {
      include: [
        { model: CategoryMaster, attributes: ['id', 'name', 'code'] },
        { model: CoatingMaster, attributes: ['id', 'name', 'code'] },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
        { model: SubCatImage, attributes: ['id', 'image', 'isPrimary', 'sortOrder', 'status'] },
      ],
    });

    if (!subCategory) {
      throw new NotFoundException('Sub-category not found');
    }

    return subCategory;
  }

  async update(id: number, updateSubCategoryDto: UpdateSubCategoryDto, adminId: number): Promise<SubCategoryMaster> {
    const subCategory = await this.subCategoryModel.findByPk(id);

    if (!subCategory) {
      throw new NotFoundException('Sub-category not found');
    }

    const { code, categoryId, coatingId } = updateSubCategoryDto;

    if (code && code !== subCategory.code) {
      const existingSubCategory = await this.subCategoryModel.findOne({ where: { code } });
      if (existingSubCategory) {
        throw new ConflictException('Sub-category code already exists');
      }
    }

    if (categoryId) {
      const category = await this.categoryModel.findByPk(categoryId);
      if (!category) {
        throw new BadRequestException('Category not found');
      }
    }

    if (coatingId) {
      const coating = await this.coatingModel.findByPk(coatingId);
      if (!coating) {
        throw new BadRequestException('Coating not found');
      }
    }

    await subCategory.update({
      ...updateSubCategoryDto,
      updatedBy: adminId,
    });

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const subCategory = await this.subCategoryModel.findByPk(id);

    if (!subCategory) {
      throw new NotFoundException('Sub-category not found');
    }

    await this.subCatImageModel.destroy({ where: { subCategoryId: id } });

    await subCategory.destroy();
  }
}
