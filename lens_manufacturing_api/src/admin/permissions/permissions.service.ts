import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Permission } from '../../models/permission.model';
import { CreatePermissionDto } from './dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectModel(Permission)
    private readonly permissionModel: typeof Permission,
  ) {}

  async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
    const { name, module, action, description } = createPermissionDto;

    // Check if permission name already exists
    const existingPermission = await this.permissionModel.findOne({
      where: { name },
    });
    if (existingPermission) {
      throw new ConflictException('Permission name already exists');
    }

    // Create permission
    return this.permissionModel.create({
      name,
      module,
      action,
      description,
    } as { name: string; module: string; action: string; description?: string });
  }

  async findAll(): Promise<Permission[]> {
    return this.permissionModel.findAll({
      order: [
        ['module', 'DESC'],
        ['action', 'DESC'],
      ],
    });
  }

  async findByModule(): Promise<Record<string, Permission[]>> {
    const permissions = await this.permissionModel.findAll({
      order: [
        ['module', 'ASC'],
        ['action', 'ASC'],
      ],
    });

    // Group by module
    const grouped: Record<string, Permission[]> = {};
    for (const permission of permissions) {
      if (!grouped[permission.module]) {
        grouped[permission.module] = [];
      }
      grouped[permission.module].push(permission);
    }

    return grouped;
  }

  async findOne(id: number): Promise<Permission> {
    const permission = await this.permissionModel.findByPk(id);

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async remove(id: number): Promise<void> {
    const permission = await this.permissionModel.findByPk(id);

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    await permission.destroy();
  }
}
