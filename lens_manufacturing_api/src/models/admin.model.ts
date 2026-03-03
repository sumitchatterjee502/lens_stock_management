import {
  Table,
  Column,
  Model,
  DataType,
  BelongsToMany,
} from 'sequelize-typescript';
import { Role } from './role.model';
import { AdminRole } from './admin-role.model';

interface AdminAttributes {
  id?: number;
  firstName?: string;
  lastName?: string;
  email: string;
  passwordHash: string;
  isActive?: boolean;
}

interface AdminCreationAttributes {
  firstName?: string;
  lastName?: string;
  email: string;
  passwordHash: string;
  isActive?: boolean;
}

@Table({ tableName: 'admins' })
export class Admin extends Model<AdminAttributes, AdminCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare firstName: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare lastName: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare passwordHash: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare isActive: boolean;

  @BelongsToMany(() => Role, () => AdminRole)
  declare roles: Role[];
}
