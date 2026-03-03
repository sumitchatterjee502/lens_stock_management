import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { Product } from './product.model';

interface PriceChangeLogAttributes {
  id?: number;
  productId: number;
  oldPrice: number;
  newPrice: number;
  priceDifference: number;
  percentageChange?: number;
  changeReason?: string;
  changedBy?: number;
}

interface PriceChangeLogCreationAttributes {
  productId: number;
  oldPrice: number;
  newPrice: number;
  priceDifference: number;
  percentageChange?: number;
  changeReason?: string;
  changedBy?: number;
}

@Table({ tableName: 'price_change_logs', updatedAt: false })
export class PriceChangeLog extends Model<PriceChangeLogAttributes, PriceChangeLogCreationAttributes> {
  @Column({ type: DataType.BIGINT, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Product)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare productId: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare oldPrice: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare newPrice: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare priceDifference: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: true })
  declare percentageChange: number;

  @Column({ type: DataType.STRING(500), allowNull: true })
  declare changeReason: string;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare changedBy: number;

  @BelongsTo(() => Product)
  declare product: Product;

  @BelongsTo(() => Admin)
  declare admin: Admin;
}
