import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { OrderDetail } from './order-detail.model';
import { Product } from './product.model';

interface OrderProductAttributes {
  id?: number;
  orderDetailId: number;
  productId: number;
  qty?: number;
  itemPrice?: number;
  eyeType?: 'RE' | 'LE';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
}

interface OrderProductCreationAttributes {
  orderDetailId: number;
  productId: number;
  qty?: number;
  itemPrice?: number;
  eyeType?: 'RE' | 'LE';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
}

@Table({ tableName: 'order_products' })
export class OrderProduct extends Model<OrderProductAttributes, OrderProductCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => OrderDetail)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare orderDetailId: number;

  @ForeignKey(() => Product)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare productId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  declare qty: number;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, defaultValue: 0.00 })
  declare itemPrice: number;

  @Column({ type: DataType.ENUM('RE', 'LE'), allowNull: true })
  declare eyeType: 'RE' | 'LE';

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare sph: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare cyl: number;

  @Column({ type: DataType.DECIMAL(5, 2), allowNull: true })
  declare add: number;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare axis: number;

  @BelongsTo(() => OrderDetail)
  declare orderDetail: OrderDetail;

  @BelongsTo(() => Product)
  declare product: Product;
}
