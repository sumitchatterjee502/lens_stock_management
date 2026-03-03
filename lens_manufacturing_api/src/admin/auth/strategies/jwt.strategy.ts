import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectModel } from '@nestjs/sequelize';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Admin } from '../../../models/admin.model';
import { Role } from '../../../models/role.model';
import { Permission } from '../../../models/permission.model';

export interface AdminJwtPayload {
  sub: number;
  email: string;
  type: 'admin';
}

@Injectable()
export class AdminJwtStrategy extends PassportStrategy(Strategy, 'admin-jwt') {
  constructor(
    configService: ConfigService,
    @InjectModel(Admin)
    private readonly adminModel: typeof Admin,
  ) {
    const secret = configService.get<string>('adminJwt.secret') || 'admin-secret';
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: AdminJwtPayload): Promise<Admin> {
    if (payload.type !== 'admin') {
      throw new UnauthorizedException('Invalid token type');
    }

    const admin = await this.adminModel.findByPk(payload.sub, {
      include: [
        {
          model: Role,
          where: { isActive: true },
          required: false,
          include: [
            {
              model: Permission,
              required: false,
            },
          ],
        },
      ],
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException('Admin not found or inactive');
    }

    return admin;
  }
}
