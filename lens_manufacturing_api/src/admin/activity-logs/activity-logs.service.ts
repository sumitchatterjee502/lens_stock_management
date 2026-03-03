import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ActivityLog } from '../../models/activity-log.model';
import { Admin } from '../../models/admin.model';
import { User } from '../../models/user.model';
import { QueryActivityLogDto } from './dto';
import { PaginatedResponse } from '../../common/interfaces';

export interface CreateActivityLogInput {
  adminId?: number;
  userId?: number;
  userType?: 'admin' | 'user' | 'anonymous';
  action: string;
  module: string;
  endpoint: string;
  method: string;
  requestBody?: string;
  responseStatus?: number;
  responseBody?: string;
  ipAddress?: string;
  userAgent?: string;
  entityId?: number;
  entityType?: string;
  oldValues?: string;
  newValues?: string;
}

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectModel(ActivityLog)
    private readonly activityLogModel: typeof ActivityLog,
  ) {}

  async create(data: CreateActivityLogInput): Promise<ActivityLog> {
    return this.activityLogModel.create(data as ActivityLog);
  }

  async findAll(queryDto: QueryActivityLogDto): Promise<PaginatedResponse<ActivityLog>> {
    const {
      adminId,
      action,
      module,
      entityType,
      entityId,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = queryDto;

    const where: Record<string, unknown> = {};

    if (adminId) where.adminId = adminId;
    if (action) where.action = action;
    if (module) where.module = module;
    if (entityType) where.entityType = entityType;
    if (entityId) where.entityId = entityId;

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

    const { count, rows } = await this.activityLogModel.findAndCountAll({
      where,
      include: [
        { model: Admin, attributes: ['id', 'email'], required: false },
        { model: User, attributes: ['id', 'email'], required: false },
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

  async findOne(id: number): Promise<ActivityLog | null> {
    return this.activityLogModel.findByPk(id, {
      include: [
        { model: Admin, attributes: ['id', 'email'], required: false },
        { model: User, attributes: ['id', 'email'], required: false },
      ],
    });
  }

  async getModules(): Promise<string[]> {
    const results = await this.activityLogModel.findAll({
      attributes: ['module'],
      group: ['module'],
      raw: true,
    });

    return results.map((r) => r.module);
  }

  async getAdminActivity(adminId: number, limit = 10): Promise<ActivityLog[]> {
    return this.activityLogModel.findAll({
      where: { adminId },
      order: [['createdAt', 'DESC']],
      limit,
    });
  }
}
