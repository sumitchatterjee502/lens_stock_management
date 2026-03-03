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
import { SubCategoryMaster } from './sub-category-master.model';
import { Product } from './product.model';

interface CoatingMasterAttributes {
  id?: number;
  name: string;
  code: string;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

interface CoatingMasterCreationAttributes {
  name: string;
  code: string;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

@Table({ tableName: 'coating_master' })
export class CoatingMaster extends Model<CoatingMasterAttributes, CoatingMasterCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare code: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare status: boolean;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare createdBy: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare updatedBy: number;

  @BelongsTo(() => Admin, 'createdBy')
  declare creator: Admin;

  @BelongsTo(() => Admin, 'updatedBy')
  declare updater: Admin;

  @HasMany(() => SubCategoryMaster)
  declare subCategories: SubCategoryMaster[];

  @HasMany(() => Product)
  declare products: Product[];
}
