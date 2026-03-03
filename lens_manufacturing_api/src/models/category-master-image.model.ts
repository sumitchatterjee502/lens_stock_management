import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Admin } from './admin.model';
import { CategoryMaster } from './category-master.model';

interface CategoryMasterImageAttributes {
  id?: number;
  categoryId: number;
  image: string;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

interface CategoryMasterImageCreationAttributes {
  categoryId: number;
  image: string;
  status?: number;
  createdBy?: number;
  updatedBy?: number;
}

export enum CategoryMasterImageStatus {
  INACTIVE = 0,
  ACTIVE = 1,
}

@Table({
  tableName: 'category_master_images',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class CategoryMasterImage extends Model<CategoryMasterImageAttributes, CategoryMasterImageCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => CategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: false, field: 'category_id' })
  declare categoryId: number;

  @Column({ type: DataType.TEXT('long'), allowNull: false })
  declare image: string;

  @Column({ type: DataType.TINYINT, defaultValue: CategoryMasterImageStatus.INACTIVE, comment: '0: inactive, 1: active' })
  declare status: boolean;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true, field: 'created_by' })
  declare createdBy: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true, field: 'updated_by' })
  declare updatedBy: number;

  @BelongsTo(() => CategoryMaster)
  declare category: CategoryMaster;

  @BelongsTo(() => Admin, 'createdBy')
  declare creator: Admin;

  @BelongsTo(() => Admin, 'updatedBy')
  declare updater: Admin;
}