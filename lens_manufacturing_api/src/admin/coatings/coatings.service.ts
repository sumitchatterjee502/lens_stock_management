import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { Admin } from '../../models/admin.model';
import { CreateCoatingDto, UpdateCoatingDto } from './dto';

@Injectable()
export class CoatingsService {
  constructor(
    @InjectModel(CoatingMaster)
    private readonly coatingModel: typeof CoatingMaster,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
  ) {}

  async create(createCoatingDto: CreateCoatingDto, adminId: number): Promise<CoatingMaster> {
    const { code } = createCoatingDto;

    const existingCoating = await this.coatingModel.findOne({ where: { code } });
    if (existingCoating) {
      throw new ConflictException('Coating code already exists');
    }

    const coating = await this.coatingModel.create({
      ...createCoatingDto,
      createdBy: adminId,
      updatedBy: adminId,
    } as CoatingMaster);

    return this.findOne(coating.id);
  }

  async findAll(): Promise<CoatingMaster[]> {
    return this.coatingModel.findAll({
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: number): Promise<CoatingMaster> {
    const coating = await this.coatingModel.findByPk(id, {
      include: [
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
    });

    if (!coating) {
      throw new NotFoundException('Coating not found');
    }

    return coating;
  }

  async update(id: number, updateCoatingDto: UpdateCoatingDto, adminId: number): Promise<CoatingMaster> {
    const coating = await this.coatingModel.findByPk(id);

    if (!coating) {
      throw new NotFoundException('Coating not found');
    }

    const { code } = updateCoatingDto;

    if (code && code !== coating.code) {
      const existingCoating = await this.coatingModel.findOne({ where: { code } });
      if (existingCoating) {
        throw new ConflictException('Coating code already exists');
      }
    }

    await coating.update({
      ...updateCoatingDto,
      updatedBy: adminId,
    });

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const coating = await this.coatingModel.findByPk(id);

    if (!coating) {
      throw new NotFoundException('Coating not found');
    }

    const subCategoryCount = await this.subCategoryModel.count({
      where: { coatingId: id },
    });

    if (subCategoryCount > 0) {
      throw new BadRequestException(
        'Cannot delete coating that is associated with sub-categories. Remove associations first.',
      );
    }

    await coating.destroy();
  }
}
