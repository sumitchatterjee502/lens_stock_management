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
import { CartDetail } from './cart-detail.model';

interface CartMasterAttributes {
  id?: number;
  userId: number;
  totalNoItem?: number;
  totalPrice?: number;
  status?: number;
}

interface CartMasterCreationAttributes {
  userId: number;
  totalNoItem?: number;
  totalPrice?: number;
  status?: number;
}

export enum CartStatus {
  ACTIVE = 1,
  COMPLETED = 2,
  ABANDONED = 3,
}

@Table({ tableName: 'cart_master' })
export class CartMaster extends Model<CartMasterAttributes, CartMasterCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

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
    defaultValue: CartStatus.ACTIVE,
    comment: '1: active, 2: completed, 3: abandoned',
  })
  declare status: number;

  @BelongsTo(() => User)
  declare user: User;

  @HasMany(() => CartDetail)
  declare cartDetails: CartDetail[];
}
