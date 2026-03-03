import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { OrderMaster, OrderStatus } from '../../models/order-master.model';
import { OrderDetail } from '../../models/order-detail.model';
import { OrderProduct } from '../../models/order-product.model';
import { Product } from '../../models/product.model';
import { User } from '../../models/user.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(OrderMaster)
    private readonly orderMasterModel: typeof OrderMaster,
    @InjectModel(OrderDetail)
    private readonly orderDetailModel: typeof OrderDetail,
    @InjectModel(OrderProduct)
    private readonly orderProductModel: typeof OrderProduct,
    @InjectModel(Product)
    private readonly productModel: typeof Product,
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly sequelize: Sequelize,
  ) {}

  /**
   * Get all sales orders with pagination, filters, date range, and user search
   */
  async findAll(query: {
    page?: number;
    limit?: number;
    status?: number;
    search?: string;
    userId?: number;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      userId,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (userId) {
      where.userId = userId;
    }

    // Date range filter
    if (startDate || endDate) {
      const dateFilter: Record<string, unknown> = {};
      if (startDate) {
        dateFilter[Op.gte as unknown as string] = new Date(`${startDate}T00:00:00`);
      }
      if (endDate) {
        dateFilter[Op.lte as unknown as string] = new Date(`${endDate}T23:59:59`);
      }
      where.createdAt = dateFilter;
    }

    // Search by orderNo
    if (search) {
      where[Op.or as unknown as string] = [
        { orderNo: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;

    // User name/email search filter
    const userWhere: Record<string, unknown> = {};
    if (search) {
      where[Op.or as unknown as string] = [
        { orderNo: { [Op.like]: `%${search}%` } },
        { '$user.firstname$': { [Op.like]: `%${search}%` } },
        { '$user.lastname$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
        { '$user.phone$': { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await this.orderMasterModel.findAndCountAll({
      where,
      attributes: ['id', 'orderNo', 'userId', 'totalNoItem', 'totalPrice', 'status', 'createdAt', 'updatedAt'],
      include: [
        {
          model: User,
          attributes: ['id', 'firstname', 'lastname', 'email', 'phone'],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined,
        },
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset,
      subQuery: false,
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Get order by ID with full details and price breakdown
   */
  async findById(orderId: number) {
    const order = await this.orderMasterModel.findByPk(orderId, {
      include: [
        {
          model: User,
          attributes: ['id', 'firstname', 'lastname', 'email', 'phone'],
        },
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

    // Build price breakdown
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
   * Get all orders for a specific user
   */
  async findByUserId(userId: number) {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'firstname', 'lastname', 'email', 'phone'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const orders = await this.orderMasterModel.findAll({
      where: { userId },
      attributes: ['id', 'orderNo', 'totalNoItem', 'totalPrice', 'status', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']],
    });

    return {
      user,
      orders,
      totalOrders: orders.length,
      totalSpent: orders
        .filter((o) => o.status !== OrderStatus.CANCELLED)
        .reduce((sum, o) => sum + Number(o.totalPrice), 0),
    };
  }

  /**
   * Sales order summary / dashboard stats
   */
  async getSalesSummary(query: { startDate?: string; endDate?: string }) {
    const { startDate, endDate } = query;

    const dateWhere: Record<string, unknown> = {};
    if (startDate || endDate) {
      const dateFilter: Record<string, unknown> = {};
      if (startDate) {
        dateFilter[Op.gte as unknown as string] = new Date(`${startDate}T00:00:00`);
      }
      if (endDate) {
        dateFilter[Op.lte as unknown as string] = new Date(`${endDate}T23:59:59`);
      }
      dateWhere.createdAt = dateFilter;
    }

    // Total orders by status
    const statusCounts = await this.orderMasterModel.findAll({
      where: dateWhere,
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        [Sequelize.fn('SUM', Sequelize.col('totalPrice')), 'totalAmount'],
      ],
      group: ['status'],
      raw: true,
    }) as any[];

    const statusNames: Record<number, string> = {
      [OrderStatus.PENDING]: 'pending',
      [OrderStatus.CONFIRMED]: 'confirmed',
      [OrderStatus.PROCESSING]: 'processing',
      [OrderStatus.COMPLETED]: 'completed',
      [OrderStatus.CANCELLED]: 'cancelled',
    };

    const byStatus: Record<string, { count: number; totalAmount: number }> = {};
    for (const s of statusCounts) {
      byStatus[statusNames[s.status] || `status_${s.status}`] = {
        count: Number(s.count),
        totalAmount: Number(s.totalAmount) || 0,
      };
    }

    // Overall totals (excluding cancelled)
    const totalOrders = await this.orderMasterModel.count({
      where: dateWhere,
    });

    const activeWhere = { ...dateWhere, status: { [Op.ne]: OrderStatus.CANCELLED } };
    const totalRevenue = await this.orderMasterModel.sum('totalPrice', {
      where: activeWhere,
    }) || 0;

    const totalItems = await this.orderMasterModel.sum('totalNoItem', {
      where: activeWhere,
    }) || 0;

    // Unique customers
    const uniqueCustomers = await this.orderMasterModel.count({
      where: dateWhere,
      distinct: true,
      col: 'userId',
    });

    // Recent orders
    const recentOrders = await this.orderMasterModel.findAll({
      where: dateWhere,
      attributes: ['id', 'orderNo', 'totalNoItem', 'totalPrice', 'status', 'createdAt'],
      include: [
        {
          model: User,
          attributes: ['id', 'firstname', 'lastname', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    return {
      totalOrders,
      totalRevenue: Number(totalRevenue),
      totalItems: Number(totalItems),
      uniqueCustomers,
      byStatus,
      recentOrders,
    };
  }

  /**
   * Update order status with stock restoration on cancel
   */
  async updateStatus(orderId: number, newStatus: number) {
    const order = await this.orderMasterModel.findByPk(orderId, {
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

    const currentStatus = order.status;

    // Validate status transitions
    const validTransitions: Record<number, number[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    const allowed = validTransitions[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      const statusLabels: Record<number, string> = {
        [OrderStatus.PENDING]: 'Pending',
        [OrderStatus.CONFIRMED]: 'Confirmed',
        [OrderStatus.PROCESSING]: 'Processing',
        [OrderStatus.COMPLETED]: 'Completed',
        [OrderStatus.CANCELLED]: 'Cancelled',
      };
      throw new BadRequestException(
        `Cannot transition from "${statusLabels[currentStatus]}" to "${statusLabels[newStatus]}"`,
      );
    }

    // If cancelling, restore stock
    if (newStatus === OrderStatus.CANCELLED) {
      const transaction = await this.sequelize.transaction();

      try {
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

        await order.update({ status: newStatus }, { transaction });
        await transaction.commit();
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } else {
      await order.update({ status: newStatus });
    }

    return this.findById(orderId);
  }
}
