import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { Admin } from '../../models/admin.model';
import { Role } from '../../models/role.model';
import { Permission } from '../../models/permission.model';
import { LoginDto } from './dto/login.dto';
import { comparePassword } from '../../common/utils/hash.util';
import { AdminJwtPayload } from './strategies/jwt.strategy';

export interface PermissionItem {
  id: number;
  name: string;
  module: string;
  action: string;
}

export interface PermissionsGroupedByModule {
  module: string;
  permissions: PermissionItem[];
}

export interface LoginResponse {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: {
    accessToken: string;
    admin: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      roles: { id: number; name: string }[];
      permissions: PermissionItem[];
      permissionsGroupedByModule: PermissionsGroupedByModule[];
    };
  };
}

export interface ErrorLoginResponse {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: null;
}

export interface ErrorProfileResponse {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: null;
}

export interface ProfileResponse {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    roles: { id: number; name: string }[];
    permissions: PermissionItem[];
    permissionsGroupedByModule: PermissionsGroupedByModule[];
  };
}
@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Admin)
    private readonly adminModel: typeof Admin,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResponse | ErrorLoginResponse> {
    const { email, password } = loginDto;

    const admin = await this.adminModel.findOne({
      where: { email },
      include: [
        {
          model: Role,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              attributes: ['id', 'name', 'module', 'action'],
              through: { attributes: [] },
            },
          ],
        },
      ],
    });

    if (!admin) {
      return {
        error: true,
        message: 'Invalid email or password',
        statusCode: HttpStatus.UNAUTHORIZED,
        responseData: null,
      } as ErrorLoginResponse;
    }

    if (!admin.isActive) {
      return {
        error: true,
        message: 'Account is deactivated',
        statusCode: HttpStatus.UNAUTHORIZED,
        responseData: null,
      } as ErrorLoginResponse;
    }

    const isPasswordValid = await comparePassword(password, admin.passwordHash);

    if (!isPasswordValid) {
      return {
        error: true,
        message: 'Invalid email or password',
        statusCode: HttpStatus.UNAUTHORIZED,
        responseData: null,
      } as ErrorLoginResponse;
    }

    const payload: AdminJwtPayload = {
      sub: admin.id,
      email: admin.email,
      type: 'admin',
    };

    const accessToken = this.jwtService.sign(payload as object, {
      secret: this.configService.get<string>('adminJwt.secret') || 'admin-secret',
      expiresIn: this.configService.get<string>('adminJwt.expiresIn') || '8h',
    } as JwtSignOptions);

    const allPermissions = (admin.roles || []).flatMap((role) => role.permissions || []);
    const permissionsMap = new Map<number, PermissionItem>();
    for (const p of allPermissions) {
      if (!permissionsMap.has(p.id)) {
        permissionsMap.set(p.id, {
          id: p.id,
          name: p.name,
          module: p.module,
          action: p.action,
        });
      }
    }
    const permissions = Array.from(permissionsMap.values());

    const byModule = new Map<string, PermissionItem[]>();
    for (const p of permissions) {
      const list = byModule.get(p.module) || [];
      list.push(p);
      byModule.set(p.module, list);
    }
    const permissionsGroupedByModule: PermissionsGroupedByModule[] = Array.from(byModule.entries()).map(
      ([module, perms]) => ({ module, permissions: perms }),
    );

    return {
      error: false,
      message: 'Login successful',
      statusCode: HttpStatus.OK,
      responseData: {
        accessToken,
        admin: {
          id: admin.id,
          firstName: admin.firstName,
          lastName: admin.lastName,
          email: admin.email,
          roles: (admin.roles || []).map((role) => ({
            id: role.id,
            name: role.name,
          })),
          permissions,
          permissionsGroupedByModule,
        },
      },
    };
  }

  async getProfile(adminId: number): Promise<ProfileResponse | ErrorProfileResponse> {
    const admin = await this.adminModel.findByPk(adminId, {
      attributes: ['id', 'firstName', 'lastName', 'email', 'isActive', 'createdAt', 'updatedAt'],
      include: [
        {
          model: Role,
          attributes: ['id', 'name'],
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              attributes: ['id', 'name', 'module', 'action'],
              through: { attributes: [] },
            },
          ],
        },
      ],
    });

    if (!admin) {
      return {
        error: true,
        message: 'Admin not found',
        statusCode: HttpStatus.NOT_FOUND,
        responseData: null,
      } as ErrorProfileResponse;
    }

    const adminJson = admin.toJSON() as any;

    const permissionsMap = new Map<number, PermissionItem>();
    for (const role of adminJson.roles || []) {
      for (const permission of role.permissions || []) {
        if (!permissionsMap.has(permission.id)) {
          permissionsMap.set(permission.id, {
            id: permission.id,
            name: permission.name,
            module: permission.module,
            action: permission.action,
          });
        }
      }
      delete role.permissions;
    }
    const permissions = Array.from(permissionsMap.values());

    const byModule = new Map<string, PermissionItem[]>();
    for (const p of permissions) {
      const list = byModule.get(p.module) || [];
      list.push(p);
      byModule.set(p.module, list);
    }
    const permissionsGroupedByModule: PermissionsGroupedByModule[] = Array.from(byModule.entries()).map(
      ([module, perms]) => ({ module, permissions: perms }),
    );

    return {
      error: false,
      message: 'Admin profile fetched successfully',
      statusCode: HttpStatus.OK,
      responseData: {
        ...adminJson,
        permissions,
        permissionsGroupedByModule,
      },
    };
  }
}
