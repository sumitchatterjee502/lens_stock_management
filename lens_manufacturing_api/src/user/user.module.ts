import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../models/user.model';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserJwtStrategy } from './strategies/user-jwt.strategy';
import { UserJwtGuard } from './guards/user-jwt.guard';
import { CatalogModule } from './catalog/catalog.module';
import { HomeModule } from './home/home.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';

@Module({
  imports: [
    CatalogModule,
    HomeModule,
    CartModule,
    OrderModule,
    SequelizeModule.forFeature([User]),
    PassportModule.register({ defaultStrategy: 'user-jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.get<string>('userJwt.expiresIn') || '7d';
        return {
          secret: configService.get<string>('userJwt.secret') || 'user-secret',
          signOptions: {
            expiresIn,
          } as JwtSignOptions,
        };
      },
    }),
  ],
  controllers: [UserController],
  providers: [UserService, UserJwtStrategy, UserJwtGuard],
  exports: [UserService, UserJwtGuard],
})
export class UserModule {}
