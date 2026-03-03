import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Role } from '../../models/role.model';
import { Permission } from '../../models/permission.model';
import { RolePermission } from '../../models/role-permission.model';
import { AdminRole } from '../../models/admin-role.model';
import { CreateRoleDto, UpdateRoleDto, AssignPermissionsDto } from './dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role)
    private readonly roleModel: typeof Role,
    @InjectModel(Permission)
    private readonly permissionModel: typeof Permission,
    @InjectModel(RolePermission)
    private readonly rolePermissionModel: typeof RolePermission,
    @InjectModel(AdminRole)
    private readonly adminRoleModel: typeof AdminRole,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, description, isActive, permissionIds } = createRoleDto;

    // Check if role name already exists
    const existingRole = await this.roleModel.findOne({ where: { name } });
    if (existingRole) {
      throw new ConflictException('Role name already exists');
    }

    // Create role
    const role = await this.roleModel.create({
      name,
      description,
      isActive: isActive ?? true,
    } as { name: string; description?: string; isActive: boolean });

    // Assign permissions if provided
    if (permissionIds && permissionIds.length > 0) {
      await this.assignPermissionsToRole(role.id, permissionIds);
    }

    return this.findOne(role.id);
  }

  async findAll(): Promise<Role[]> {
    return this.roleModel.findAll({
      include: [
        {
          model: Permission,
          attributes: ['id', 'name', 'module', 'action', 'description'],
          through: { attributes: [] },
        },
      ],
      order: [['id', 'DESC']],
    });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleModel.findByPk(id, {
      include: [
        {
          model: Permission,
          attributes: ['id', 'name', 'module', 'action', 'description'],
          through: { attributes: [] },
        },
      ],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.roleModel.findByPk(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Prevent modifying system roles
    if (['super_admin'].includes(role.name) && updateRoleDto.name) {
      throw new BadRequestException('Cannot rename system roles');
    }

    const { name, description, isActive } = updateRoleDto;

    // Check if name is being changed and already exists
    if (name && name !== role.name) {
      const existingRole = await this.roleModel.findOne({ where: { name } });
      if (existingRole) {
        throw new ConflictException('Role name already exists');
      }
      role.name = name;
    }

    if (description !== undefined) {
      role.description = description;
    }

    if (typeof isActive === 'boolean') {
      role.isActive = isActive;
    }

    await role.save();

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const role = await this.roleModel.findByPk(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Prevent deleting system roles
    if (['super_admin', 'admin', 'sub_admin'].includes(role.name)) {
      throw new BadRequestException('Cannot delete system roles');
    }

    // Check if role is assigned to any admins
    const adminRolesCount = await this.adminRoleModel.count({
      where: { roleId: id },
    });

    if (adminRolesCount > 0) {
      throw new BadRequestException(
        'Cannot delete role that is assigned to admins. Remove role assignments first.',
      );
    }

    await role.destroy();
  }

  async assignPermissions(
    id: number,
    assignPermissionsDto: AssignPermissionsDto,
  ): Promise<Role> {
    const role = await this.roleModel.findByPk(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    await this.assignPermissionsToRole(id, assignPermissionsDto.permissionIds);

    return this.findOne(id);
  }

  private async assignPermissionsToRole(
    roleId: number,
    permissionIds: number[],
  ): Promise<void> {
    // Validate all permission IDs exist
    const permissions = await this.permissionModel.findAll({
      where: { id: permissionIds },
    });

    if (permissions.length !== permissionIds.length) {
      throw new BadRequestException('One or more permission IDs are invalid');
    }

    // Remove existing permissions
    await this.rolePermissionModel.destroy({ where: { roleId } });

    // Assign new permissions
    const rolePermissions = permissionIds.map((permissionId) => ({
      roleId,
      permissionId,
    }));

    await this.rolePermissionModel.bulkCreate(
      rolePermissions as { roleId: number; permissionId: number }[],
    );
  }
}
