import {
  Table,
  Column,
  Model,
  DataType,
  BelongsToMany,
} from 'sequelize-typescript';
import { Admin } from './admin.model';
import { AdminRole } from './admin-role.model';
import { Permission } from './permission.model';
import { RolePermission } from './role-permission.model';

interface RoleAttributes {
  id?: number;
  name: string;
  description?: string;
  isActive?: boolean;
}

interface RoleCreationAttributes {
  name: string;
  description?: string;
  isActive?: boolean;
}

@Table({ tableName: 'roles' })
export class Role extends Model<RoleAttributes, RoleCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare name: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare description: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare isActive: boolean;

  @BelongsToMany(() => Admin, () => AdminRole)
  declare admins: Admin[];

  @BelongsToMany(() => Permission, () => RolePermission)
  declare permissions: Permission[];
}
