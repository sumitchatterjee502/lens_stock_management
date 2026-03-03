import { Table, Column, Model, DataType } from 'sequelize-typescript';

interface UserAttributes {
  id?: number;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone?: string | null;
  profile_image?: string | null;
  status?: number;
}

interface UserCreationAttributes {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone?: string | null;
  profile_image?: string | null;
  status?: number;
}

export enum UserStatus {
  INACTIVE = 0,
  ACTIVE = 1,
  BLOCKED = 2,
}

@Table({ tableName: 'users' })
export class User extends Model<UserAttributes, UserCreationAttributes> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare firstname: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare lastname: string;

  @Column({ type: DataType.STRING(255), allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare password: string;

  @Column({ type: DataType.STRING(15), allowNull: true, defaultValue: null })
  declare phone: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true, defaultValue: null })
  declare profile_image: string | null;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    defaultValue: UserStatus.INACTIVE,
    comment: '0: inactive, 1: active, 2: blocked',
  })
  declare status: number;
}
