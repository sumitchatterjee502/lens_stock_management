import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { User } from './user.model';
import { OrderDetail } from './order-detail.model';

interface OrderMasterAttributes {
  id?: number;
  orderNo: string;
  userId: number;
  totalNoItem?: number;
  totalPrice?: number;
  status?: number;
}

interface OrderMasterCreationAttributes {
  orderNo: string;
  userId: number;
  totalNoItem?: number;
  totalPrice?: number;
  status?: number;
}

export enum OrderStatus {
  PENDING = 1,
  CONFIRMED = 2,
  PROCESSING = 3,
  COMPLETED = 4,
  CANCELLED = 5,
}

@Table({ tableName: 'order_master' })
export class OrderMaster extends Model<OrderMasterAttributes, OrderMasterCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare orderNo: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare userId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalNoItem: number;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false, defaultValue: 0.00 })
  declare totalPrice: number;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    defaultValue: OrderStatus.PENDING,
    comment: '1: pending, 2: confirmed, 3: processing, 4: completed, 5: cancelled',
  })
  declare status: number;

  @BelongsTo(() => User)
  declare user: User;

  @HasMany(() => OrderDetail)
  declare orderDetails: OrderDetail[];
}
