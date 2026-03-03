import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { OrderMaster } from './order-master.model';
import { SubCategoryMaster } from './sub-category-master.model';
import { OrderProduct } from './order-product.model';

interface OrderDetailAttributes {
  id?: number;
  orderMasterId: number;
  subCategoryId: number;
  qty?: number;
  price?: number;
}

interface OrderDetailCreationAttributes {
  orderMasterId: number;
  subCategoryId: number;
  qty?: number;
  price?: number;
}

@Table({ tableName: 'order_details' })
export class OrderDetail extends Model<OrderDetailAttributes, OrderDetailCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => OrderMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare orderMasterId: number;

  @ForeignKey(() => SubCategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare subCategoryId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare qty: number;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false, defaultValue: 0.00 })
  declare price: number;

  @BelongsTo(() => OrderMaster)
  declare orderMaster: OrderMaster;

  @BelongsTo(() => SubCategoryMaster)
  declare subCategory: SubCategoryMaster;

  @HasMany(() => OrderProduct)
  declare orderProducts: OrderProduct[];
}
