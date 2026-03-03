import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { Role } from './role.model';

interface AdminRoleAttributes {
  id?: number;
  adminId: number;
  roleId: number;
}

interface AdminRoleCreationAttributes {
  adminId: number;
  roleId: number;
}

@Table({ tableName: 'admin_roles' })
export class AdminRole extends Model<AdminRoleAttributes, AdminRoleCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Admin)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare adminId: number;

  @ForeignKey(() => Role)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare roleId: number;
}
