import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { PriceChangeLog } from '../../models/price-change-log.model';
import { Product } from '../../models/product.model';
import { Admin } from '../../models/admin.model';
import { QueryPriceChangeLogDto } from './dto';
import { PaginatedResponse } from '../../common/interfaces';

export interface PriceTrend {
  productId: number;
  productName: string;
  skuCode: string;
  currentPrice: number;
  totalChanges: number;
  avgChange: number;
  maxPrice: number;
  minPrice: number;
  firstPrice: number;
  lastChange: Date;
}

@Injectable()
export class PriceChangeLogsService {
  constructor(
    @InjectModel(PriceChangeLog)
    private readonly priceChangeLogModel: typeof PriceChangeLog,
    @InjectModel(Product)
    private readonly productModel: typeof Product,
  ) {}

  async findAll(queryDto: QueryPriceChangeLogDto): Promise<PaginatedResponse<PriceChangeLog>> {
    const {
      productId,
      changedBy,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = queryDto;

    const where: Record<string, unknown> = {};

    if (productId) where.productId = productId;
    if (changedBy) where.changedBy = changedBy;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        (where.createdAt as Record<symbol, unknown>)[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        (where.createdAt as Record<symbol, unknown>)[Op.lte] = new Date(endDate);
      }
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await this.priceChangeLogModel.findAndCountAll({
      where,
      include: [
        { model: Product, attributes: ['id', 'name', 'skuCode', 'price'] },
        { model: Admin, attributes: ['id', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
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

  async findByProduct(productId: number): Promise<PriceChangeLog[]> {
    return this.priceChangeLogModel.findAll({
      where: { productId },
      include: [
        { model: Admin, attributes: ['id', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async getPriceTrend(productId: number): Promise<PriceTrend | null> {
    const product = await this.productModel.findByPk(productId);
    if (!product) return null;

    const logs = await this.priceChangeLogModel.findAll({
      where: { productId },
      order: [['createdAt', 'ASC']],
      raw: true,
    });

    if (logs.length === 0) {
      return {
        productId,
        productName: product.name,
        skuCode: product.skuCode,
        currentPrice: Number(product.price),
        totalChanges: 0,
        avgChange: 0,
        maxPrice: Number(product.price),
        minPrice: Number(product.price),
        firstPrice: Number(product.price),
        lastChange: product.updatedAt,
      };
    }

    const allPrices = [
      Number(logs[0].oldPrice),
      ...logs.map((l) => Number(l.newPrice)),
    ];
    const totalChange = logs.reduce((sum, l) => sum + Number(l.priceDifference), 0);

    return {
      productId,
      productName: product.name,
      skuCode: product.skuCode,
      currentPrice: Number(product.price),
      totalChanges: logs.length,
      avgChange: Number((totalChange / logs.length).toFixed(2)),
      maxPrice: Math.max(...allPrices),
      minPrice: Math.min(...allPrices),
      firstPrice: Number(logs[0].oldPrice),
      lastChange: logs[logs.length - 1].createdAt,
    };
  }

  async getTopChangedProducts(limit = 10): Promise<Array<{ productId: number; changeCount: number; product: Product }>> {
    const results = await this.priceChangeLogModel.findAll({
      attributes: [
        'productId',
        [this.priceChangeLogModel.sequelize!.fn('COUNT', this.priceChangeLogModel.sequelize!.col('id')), 'changeCount'],
      ],
      include: [
        { model: Product, attributes: ['id', 'name', 'skuCode', 'price'] },
      ],
      group: ['productId'],
      order: [[this.priceChangeLogModel.sequelize!.literal('changeCount'), 'DESC']],
      limit,
    });

    return results.map((r) => ({
      productId: r.productId,
      changeCount: Number((r as PriceChangeLog & { dataValues: { changeCount: number } }).dataValues.changeCount),
      product: r.product,
    }));
  }
}
