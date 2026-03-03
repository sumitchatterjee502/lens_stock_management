import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Admin } from '../models/admin.model';
import { Role } from '../models/role.model';
import { Permission } from '../models/permission.model';
import { AdminRole } from '../models/admin-role.model';
import { RolePermission } from '../models/role-permission.model';
import { CoatingMaster } from '../models/coating-master.model';
import { CategoryMaster } from '../models/category-master.model';
import { CategoryMasterImage } from '../models/category-master-image.model';
import { SubCategoryMaster } from '../models/sub-category-master.model';
import { SubCatImage } from '../models/sub-cat-image.model';
import { Product } from '../models/product.model';
import { ActivityLog } from '../models/activity-log.model';
import { PriceChangeLog } from '../models/price-change-log.model';
import { User } from '../models/user.model';
import { Banner } from '../models/banner.model';
import { CartMaster } from '../models/cart-master.model';
import { CartDetail } from '../models/cart-detail.model';
import { CartProduct } from '../models/cart-product.model';
import { OrderMaster } from '../models/order-master.model';
import { OrderDetail } from '../models/order-detail.model';
import { OrderProduct } from '../models/order-product.model';
import { MysqlService } from './mysql/mysql.service';
import { MysqlHealthService } from './mysql/mysql-health.service';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        dialect: 'mysql',
        host: cfg.get<string>('db.host'),
        port: cfg.get<number>('db.port'),
        username: cfg.get<string>('db.user'),
        password: cfg.get<string>('db.pass'),
        database: cfg.get<string>('db.name'),
        models: [
          Admin,
          Role,
          Permission,
          AdminRole,
          RolePermission,
          CoatingMaster,
          CategoryMaster,
          CategoryMasterImage,
          SubCategoryMaster,
          SubCatImage,
          Product,
          ActivityLog,
          PriceChangeLog,
          User,
          Banner,
          CartMaster,
          CartDetail,
          CartProduct,
          OrderMaster,
          OrderDetail,
          OrderProduct,
        ],
        autoLoadModels: true,
        synchronize: true, // DEV ONLY
        logging: false,
      }),
    }),
  ],
  providers: [MysqlService, MysqlHealthService],
  exports: [SequelizeModule, MysqlService, MysqlHealthService],
})
export class DatabaseModule {}
