import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { User } from './user.model';

interface ActivityLogAttributes {
  id?: number;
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

interface ActivityLogCreationAttributes {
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

@Table({ tableName: 'activity_logs', updatedAt: false })
export class ActivityLog extends Model<ActivityLogAttributes, ActivityLogCreationAttributes> {
  @Column({ type: DataType.BIGINT, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare adminId: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare userId: number;

  @Column({ type: DataType.ENUM('admin', 'user', 'anonymous'), allowNull: true, defaultValue: 'anonymous' })
  declare userType: 'admin' | 'user' | 'anonymous';

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare action: string;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare module: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare endpoint: string;

  @Column({ type: DataType.STRING(10), allowNull: false })
  declare method: string;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare requestBody: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare responseStatus: number;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare responseBody: string;

  @Column({ type: DataType.STRING(45), allowNull: true })
  declare ipAddress: string;

  @Column({ type: DataType.STRING(500), allowNull: true })
  declare userAgent: string;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare entityId: number;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare entityType: string;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare oldValues: string;

  @Column({ type: DataType.TEXT('long'), allowNull: true })
  declare newValues: string;

  @BelongsTo(() => Admin)
  declare admin: Admin;

  @BelongsTo(() => User)
  declare user: User;
}
