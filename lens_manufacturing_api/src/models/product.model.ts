import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { CoatingMaster } from './coating-master.model';
import { CategoryMaster } from './category-master.model';
import { SubCategoryMaster } from './sub-category-master.model';
import { PriceChangeLog } from './price-change-log.model';

interface ProductAttributes {
  id?: number;
  name: string;
  skuCode: string;
  skuName?: string;
  description?: string;
  details?: string;
  groupName?: string;
  coatingId?: number;
  categoryId?: number;
  subCategoryId?: number;
  barCodeNo?: string;
  qty?: number;
  price?: number;
  eyeType?: 'LE' | 'RE' | 'BOTH';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
  shortfall?: number;
  status?: boolean;
  importType?: 'manual' | 'excel';
  createdBy?: number;
  updatedBy?: number;
}

interface ProductCreationAttributes {
  name: string;
  skuCode: string;
  skuName?: string;
  description?: string;
  details?: string;
  groupName?: string;
  coatingId?: number;
  categoryId?: number;
  subCategoryId?: number;
  barCodeNo?: string;
  qty?: number;
  price?: number;
  eyeType?: 'LE' | 'RE' | 'BOTH';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
  shortfall?: number;
  status?: boolean;
  importType?: 'manual' | 'excel';
  createdBy?: number;
  updatedBy?: number;
}

@Table({ tableName: 'products' })
export class Product extends Model<ProductAttributes, ProductCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(100), allowNull: false, unique: true })
  declare skuCode: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare skuName: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare description: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare details: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare groupName: string;

  @ForeignKey(() => CoatingMaster)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare coatingId: number;

  @ForeignKey(() => CategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare categoryId: number;

  @ForeignKey(() => SubCategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare subCategoryId: number;

  @Column({ type: DataType.STRING(100), allowNull: true, unique: true })
  declare barCodeNo: string;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  declare qty: number;

  @Column({ type: DataType.DECIMAL(10, 2), defaultValue: 0.00 })
  declare price: number;

  @Column({ type: DataType.ENUM('LE', 'RE', 'BOTH'), allowNull: true })
  declare eyeType: 'LE' | 'RE' | 'BOTH';

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare sph: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare cyl: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare add: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare axis: number;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  declare shortfall: number;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare status: boolean;

  @Column({ type: DataType.ENUM('manual', 'excel'), defaultValue: 'manual' })
  declare importType: 'manual' | 'excel';

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare createdBy: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare updatedBy: number;

  @BelongsTo(() => CoatingMaster)
  declare coating: CoatingMaster;

  @BelongsTo(() => CategoryMaster)
  declare category: CategoryMaster;

  @BelongsTo(() => SubCategoryMaster)
  declare subCategory: SubCategoryMaster;

  @BelongsTo(() => Admin, 'createdBy')
  declare creator: Admin;

  @BelongsTo(() => Admin, 'updatedBy')
  declare updater: Admin;

  @HasMany(() => PriceChangeLog)
  declare priceChangeLogs: PriceChangeLog[];
}
