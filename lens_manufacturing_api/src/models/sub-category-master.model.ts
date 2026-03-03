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
import { CategoryMaster } from './category-master.model';
import { CoatingMaster } from './coating-master.model';
import { SubCatImage } from './sub-cat-image.model';
import { Product } from './product.model';

interface SubCategoryMasterAttributes {
  id?: number;
  name: string;
  code: string;
  details?: string;
  description?: string;
  stockGroup?: string;
  categoryId: number;
  coatingId: number;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

interface SubCategoryMasterCreationAttributes {
  name: string;
  code: string;
  details?: string;
  description?: string;
  stockGroup?: string;
  categoryId: number;
  coatingId: number;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

@Table({ tableName: 'sub_category_master' })
export class SubCategoryMaster extends Model<SubCategoryMasterAttributes, SubCategoryMasterCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare code: string;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare details: string;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare description: string;

  @Column({ type: DataType.TEXT(), allowNull: true })
  declare stockGroup: string;

  @ForeignKey(() => CategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare categoryId: number;

  @ForeignKey(() => CoatingMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare coatingId: number;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare status: boolean;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare createdBy: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare updatedBy: number;

  @BelongsTo(() => CategoryMaster)
  declare category: CategoryMaster;

  @BelongsTo(() => CoatingMaster)
  declare coating: CoatingMaster;

  @BelongsTo(() => Admin, 'createdBy')
  declare creator: Admin;

  @BelongsTo(() => Admin, 'updatedBy')
  declare updater: Admin;

  @HasMany(() => SubCatImage)
  declare images: SubCatImage[];

  @HasMany(() => Product)
  declare products: Product[];
}
