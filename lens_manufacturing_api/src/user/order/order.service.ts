import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { OrderMaster, OrderStatus } from '../../models/order-master.model';
import { OrderDetail } from '../../models/order-detail.model';
import { OrderProduct } from '../../models/order-product.model';
import { CartMaster, CartStatus } from '../../models/cart-master.model';
import { CartDetail } from '../../models/cart-detail.model';
import { CartProduct } from '../../models/cart-product.model';
import { Product } from '../../models/product.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(OrderMaster)
    private readonly orderMasterModel: typeof OrderMaster,
    @InjectModel(OrderDetail)
    private readonly orderDetailModel: typeof OrderDetail,
    @InjectModel(OrderProduct)
    private readonly orderProductModel: typeof OrderProduct,
    @InjectModel(CartMaster)
    private readonly cartMasterModel: typeof CartMaster,
    @InjectModel(CartDetail)
    private readonly cartDetailModel: typeof CartDetail,
    @InjectModel(CartProduct)
    private readonly cartProductModel: typeof CartProduct,
    @InjectModel(Product)
    private readonly productModel: typeof Product,
    private readonly sequelize: Sequelize,
  ) {}

  /**
   * Generate unique order number: ORD-YYYYMMDD-XXXXX
   */
  private async generateOrderNo(): Promise<string> {
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
      (date.getMonth() + 1).toString().padStart(2, '0') +
      date.getDate().toString().padStart(2, '0');

    const todayStart = `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
    const count = await this.orderMasterModel.count({
      where: this.sequelize.where(
        this.sequelize.fn('DATE', this.sequelize.col('createdAt')),
        todayStart,
      ),
    });

    const seq = (count + 1).toString().padStart(5, '0');
    return `ORD-${dateStr}-${seq}`;
  }

  /**
   * Submit cart → create order + deduct stock + update shortfall.
   * Uses the user's active cart. After order is created, all related cart data
   * (cart_products, cart_details, cart_master) for that cart is removed.
   */
  async submitOrder(userId: number): Promise<OrderMaster> {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      include: [
        {
          model: CartDetail,
          include: [{ model: CartProduct }],
        },
      ],
    });

    if (!cart) {
      throw new NotFoundException('Cart not found or not active');
    }

    if (!cart.cartDetails || cart.cartDetails.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Use a transaction to ensure atomicity
    const transaction = await this.sequelize.transaction();

    try {
      // Re-validate stock for all cart products before processing
      for (const detail of cart.cartDetails) {
        for (const cartProduct of detail.cartProducts) {
          const product = await this.productModel.findByPk(cartProduct.productId, { transaction });
          if (!product) {
            throw new BadRequestException(
              `Product ID ${cartProduct.productId} no longer exists`,
            );
          }
          if (!product.status) {
            throw new BadRequestException(
              `Product "${product.name}" is no longer active`,
            );
          }
          if (product.qty < cartProduct.qty) {
            throw new BadRequestException(
              `Insufficient stock for "${product.name}" (available: ${product.qty}, in cart: ${cartProduct.qty})`,
            );
          }
        }
      }

      // Generate order number
      const orderNo = await this.generateOrderNo();

      // Create order_master (no cartMasterId; cart data is deleted after commit)
      const order = await this.orderMasterModel.create(
        {
          orderNo,
          userId,
          totalNoItem: cart.totalNoItem,
          totalPrice: cart.totalPrice,
          status: OrderStatus.PENDING,
        },
        { transaction },
      );

      // Process each cart detail → order detail
      for (const cartDetail of cart.cartDetails) {
        const orderDetail = await this.orderDetailModel.create(
          {
            orderMasterId: order.id,
            subCategoryId: cartDetail.subCategoryId,
            qty: cartDetail.qty,
            price: cartDetail.price,
          },
          { transaction },
        );

        // Process each cart product → order product (copy stored power from cart)
        for (const cartProduct of cartDetail.cartProducts) {
          await this.orderProductModel.create(
            {
              orderDetailId: orderDetail.id,
              productId: cartProduct.productId,
              qty: cartProduct.qty,
              itemPrice: cartProduct.itemPrice,
              eyeType: cartProduct.eyeType,
              sph: cartProduct.sph,
              cyl: cartProduct.cyl,
              add: cartProduct.add,
              axis: cartProduct.axis,
            },
            { transaction },
          );

          // Deduct stock from product
          const product = await this.productModel.findByPk(cartProduct.productId, { transaction });
          if (product) {
            const newQty = product.qty - cartProduct.qty;
            const newShortfall = newQty < 0 ? Math.abs(newQty) : 0;

            await product.update(
              {
                qty: Math.max(newQty, 0),
                shortfall: newShortfall,
              },
              { transaction },
            );
          }
        }
      }

      await transaction.commit();

      // Remove all cart data for this cart: cart_products → cart_details → cart_master
      const cartDetailIds = cart.cartDetails.map((cd) => cd.id);
      if (cartDetailIds.length > 0) {
        await this.cartProductModel.destroy({ where: { cartDetailId: cartDetailIds } });
        await this.cartDetailModel.destroy({ where: { cartMasterId: cart.id } });
      }
      await this.cartMasterModel.destroy({ where: { id: cart.id } });

      return this.getOrderById(userId, order.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Get all orders for a user
   */
  async getOrders(userId: number): Promise<OrderMaster[]> {
    return this.orderMasterModel.findAll({
      where: { userId },
      attributes: ['id', 'orderNo', 'totalNoItem', 'totalPrice', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
  }

  /**
   * Get a specific order with full details and price breakdown
   */
  async getOrderById(userId: number, orderId: number) {
    const order = await this.orderMasterModel.findOne({
      where: { id: orderId, userId },
      include: [
        {
          model: OrderDetail,
          include: [
            {
              model: SubCategoryMaster,
              attributes: ['id', 'name', 'code'],
              include: [
                {
                  model: SubCatImage,
                  as: 'images',
                  where: { status: true },
                  attributes: ['id', 'image', 'isPrimary'],
                  required: false,
                },
              ],
            },
            {
              model: OrderProduct,
              include: [
                {
                  model: Product,
                  attributes: ['id', 'name', 'skuCode', 'skuName', 'price', 'eyeType', 'sph', 'cyl', 'add', 'axis'],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Build price breakdown per detail (subcategory group)
    const orderJson = order.toJSON() as any;
    if (orderJson.orderDetails) {
      for (const detail of orderJson.orderDetails) {
        const rightEyeProducts = (detail.orderProducts || []).filter(
          (op: any) => (op.eyeType ?? op.product?.eyeType) === 'RE',
        );
        const leftEyeProducts = (detail.orderProducts || []).filter(
          (op: any) => (op.eyeType ?? op.product?.eyeType) === 'LE',
        );

        // Use stored power from order_products (snapshot at order time); fallback to product
        detail.priceBreakdown = {
          rightEye: {
            items: rightEyeProducts.map((op: any) => ({
              productId: op.productId,
              name: op.product?.name,
              eyeType: op.eyeType ?? 'RE',
              sph: op.sph ?? op.product?.sph,
              cyl: op.cyl ?? op.product?.cyl,
              add: op.add ?? op.product?.add,
              axis: op.axis ?? op.product?.axis,
              qty: op.qty,
              unitPrice: op.itemPrice,
              totalPrice: op.qty * Number(op.itemPrice),
            })),
            subtotal: rightEyeProducts.reduce(
              (sum: number, op: any) => sum + op.qty * Number(op.itemPrice),
              0,
            ),
          },
          leftEye: {
            items: leftEyeProducts.map((op: any) => ({
              productId: op.productId,
              name: op.product?.name,
              eyeType: op.eyeType ?? 'LE',
              sph: op.sph ?? op.product?.sph,
              cyl: op.cyl ?? op.product?.cyl,
              add: op.add ?? op.product?.add,
              axis: op.axis ?? op.product?.axis,
              qty: op.qty,
              unitPrice: op.itemPrice,
              totalPrice: op.qty * Number(op.itemPrice),
            })),
            subtotal: leftEyeProducts.reduce(
              (sum: number, op: any) => sum + op.qty * Number(op.itemPrice),
              0,
            ),
          },
          detailTotal: Number(detail.price),
        };
      }
    }

    return orderJson;
  }

  /**
   * Cancel a pending order and restore stock
   */
  async cancelOrder(userId: number, orderId: number) {
    const order = await this.orderMasterModel.findOne({
      where: { id: orderId, userId },
      include: [
        {
          model: OrderDetail,
          include: [{ model: OrderProduct }],
        },
      ],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException(
        'Only pending orders can be cancelled',
      );
    }

    const transaction = await this.sequelize.transaction();

    try {
      // Restore stock for each order product
      for (const detail of order.orderDetails) {
        for (const orderProduct of detail.orderProducts) {
          const product = await this.productModel.findByPk(
            orderProduct.productId,
            { transaction },
          );
          if (product) {
            const restoredQty = product.qty + orderProduct.qty;
            await product.update(
              {
                qty: restoredQty,
                shortfall: Math.max(product.shortfall - orderProduct.qty, 0),
              },
              { transaction },
            );
          }
        }
      }

      // Mark order as cancelled
      await order.update(
        { status: OrderStatus.CANCELLED },
        { transaction },
      );

      await transaction.commit();

      return { message: 'Order cancelled successfully', orderNo: order.orderNo };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
