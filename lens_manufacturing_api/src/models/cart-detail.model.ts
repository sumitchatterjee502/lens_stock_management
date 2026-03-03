import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { CartMaster } from './cart-master.model';
import { SubCategoryMaster } from './sub-category-master.model';
import { CartProduct } from './cart-product.model';

interface CartDetailAttributes {
  id?: number;
  cartMasterId: number;
  subCategoryId: number;
  qty?: number;
  price?: number;
}

interface CartDetailCreationAttributes {
  cartMasterId: number;
  subCategoryId: number;
  qty?: number;
  price?: number;
}

@Table({ tableName: 'cart_details' })
export class CartDetail extends Model<CartDetailAttributes, CartDetailCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => CartMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare cartMasterId: number;

  @ForeignKey(() => SubCategoryMaster)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare subCategoryId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare qty: number;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false, defaultValue: 0.00 })
  declare price: number;

  @BelongsTo(() => CartMaster)
  declare cartMaster: CartMaster;

  @BelongsTo(() => SubCategoryMaster)
  declare subCategory: SubCategoryMaster;

  @HasMany(() => CartProduct)
  declare cartProducts: CartProduct[];
}
