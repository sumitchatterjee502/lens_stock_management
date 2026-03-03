import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { CartDetail } from './cart-detail.model';
import { Product } from './product.model';

interface CartProductAttributes {
  id?: number;
  cartDetailId: number;
  productId: number;
  qty?: number;
  itemPrice?: number;
  eyeType?: 'RE' | 'LE';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
}

interface CartProductCreationAttributes {
  cartDetailId: number;
  productId: number;
  qty?: number;
  itemPrice?: number;
  eyeType?: 'RE' | 'LE';
  sph?: number;
  cyl?: number;
  add?: number;
  axis?: number;
}

@Table({ tableName: 'cart_products' })
export class CartProduct extends Model<CartProductAttributes, CartProductCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => CartDetail)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare cartDetailId: number;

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

  @BelongsTo(() => CartDetail)
  declare cartDetail: CartDetail;

  @BelongsTo(() => Product)
  declare product: Product;
}
