import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { Role } from './role.model';
import { Permission } from './permission.model';

interface RolePermissionAttributes {
  id?: number;
  roleId: number;
  permissionId: number;
}

interface RolePermissionCreationAttributes {
  roleId: number;
  permissionId: number;
}

@Table({ tableName: 'role_permissions' })
export class RolePermission extends Model<RolePermissionAttributes, RolePermissionCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Role)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare roleId: number;

  @ForeignKey(() => Permission)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare permissionId: number;
}
