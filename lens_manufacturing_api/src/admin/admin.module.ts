import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AdminsModule } from './admins/admins.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { CoatingsModule } from './coatings/coatings.module';
import { CategoriesModule } from './categories/categories.module';
import { SubCategoriesModule } from './sub-categories/sub-categories.module';
import { ProductsModule } from './products/products.module';
import { SubCatImagesModule } from './sub-cat-images/sub-cat-images.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { PriceChangeLogsModule } from './price-change-logs/price-change-logs.module';
import { BannersModule } from './banners/banners.module';
import { OrdersModule } from './orders/orders.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    AuthModule,
    AdminsModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    CoatingsModule,
    CategoriesModule,
    SubCategoriesModule,
    ProductsModule,
    SubCatImagesModule,
    ActivityLogsModule,
    PriceChangeLogsModule,
    BannersModule,
    OrdersModule,
  ],
  exports: [
    AuthModule,
    AdminsModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    CoatingsModule,
    CategoriesModule,
    SubCategoriesModule,
    ProductsModule,
    SubCatImagesModule,
    ActivityLogsModule,
    PriceChangeLogsModule,
    BannersModule,
    OrdersModule,
  ],
})
export class AdminModule {}
