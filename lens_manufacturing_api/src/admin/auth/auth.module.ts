import { Module } from '@nestjs/common';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AdminJwtStrategy } from './strategies/jwt.strategy';
import { Admin } from '../../models/admin.model';
import { Role } from '../../models/role.model';
import { Permission } from '../../models/permission.model';
import { AdminRole } from '../../models/admin-role.model';
import { RolePermission } from '../../models/role-permission.model';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'admin-jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.get<string>('adminJwt.expiresIn') || '8h';
        return {
          secret: configService.get<string>('adminJwt.secret') || 'admin-secret',
          signOptions: {
            expiresIn,
          } as JwtSignOptions,
        };
      },
    }),
    SequelizeModule.forFeature([Admin, Role, Permission, AdminRole, RolePermission]),
  ],
  controllers: [AuthController],
  providers: [AuthService, AdminJwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
