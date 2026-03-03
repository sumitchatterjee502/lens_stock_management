import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Admin } from './admin.model';

interface BannerAttributes {
  id?: number;
  image: string;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

interface BannerCreationAttributes {
  image: string;
  status?: boolean;
  createdBy?: number;
  updatedBy?: number;
}

@Table({ tableName: 'banners' })
export class Banner extends Model<BannerAttributes, BannerCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(500), allowNull: false })
  declare image: string;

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
}
