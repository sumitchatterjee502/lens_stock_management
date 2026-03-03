import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { SubCategoryMaster } from './sub-category-master.model';

interface SubCatImageAttributes {
  id?: number;
  subCategoryId: number;
  image: string;
  status?: boolean;
  isPrimary?: boolean;
  sortOrder?: number;
  createdBy?: number;
  updatedBy?: number;
}

interface SubCatImageCreationAttributes {
  subCategoryId: number;
  image: string;
  status?: boolean;
  isPrimary?: boolean;
  sortOrder?: number;
  createdBy?: number;
  updatedBy?: number;
}

@Table({ tableName: 'sub_cat_images' })
export class SubCatImage extends Model<SubCatImageAttributes, SubCatImageCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => SubCategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare subCategoryId: number;

  @Column({ type: DataType.STRING(500), allowNull: false })
  declare image: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare status: boolean;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare isPrimary: boolean;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  declare sortOrder: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare createdBy: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare updatedBy: number;

  @BelongsTo(() => SubCategoryMaster)
  declare subCategory: SubCategoryMaster;

  @BelongsTo(() => Admin, 'createdBy')
  declare creator: Admin;

  @BelongsTo(() => Admin, 'updatedBy')
  declare updater: Admin;
}
