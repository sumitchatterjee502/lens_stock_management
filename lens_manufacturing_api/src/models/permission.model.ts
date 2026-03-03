import {
  Table,
  Column,
  Model,
  DataType,
  BelongsToMany,
} from 'sequelize-typescript';
import { Role } from './role.model';
import { RolePermission } from './role-permission.model';

interface PermissionAttributes {
  id?: number;
  name: string;
  module: string;
  action: string;
  description?: string;
}

interface PermissionCreationAttributes {
  name: string;
  module: string;
  action: string;
  description?: string;
}

@Table({ tableName: 'permissions' })
export class Permission extends Model<PermissionAttributes, PermissionCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(100), allowNull: false, unique: true })
  declare name: string;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare module: string;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare action: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare description: string;

  @BelongsToMany(() => Role, () => RolePermission)
  declare roles: Role[];
}
