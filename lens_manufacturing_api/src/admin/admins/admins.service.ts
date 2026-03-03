import {
  Injectable,
  Logger,
  ConflictException,
  NotFoundException,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Admin } from '../../models/admin.model';
import { Role } from '../../models/role.model';
import { AdminRole } from '../../models/admin-role.model';
import { Permission } from '../../models/permission.model';
import { CreateAdminDto, UpdateAdminDto, AssignRolesDto } from './dto';
import { generateStrongPassword, hashPassword } from '../../common/utils/hash.util';
import { MailService } from '../../mail/mail.service';
import { ApiResponse, ErrorResponse } from '../../common/interfaces/response';

@Injectable()
export class AdminsService {
  private readonly logger = new Logger(AdminsService.name);

  constructor(
    @InjectModel(Admin)
    private readonly adminModel: typeof Admin,
    @InjectModel(Role)
    private readonly roleModel: typeof Role,
    @InjectModel(AdminRole)
    private readonly adminRoleModel: typeof AdminRole,
    private readonly mailService: MailService,
  ) {}

  async create(createAdminDto: CreateAdminDto): Promise<ApiResponse<Admin> | ErrorResponse> {
    const { firstName, lastName, email, roleIds, isActive } = createAdminDto;

    // Check if email already exists
    const existingAdmin = await this.adminModel.findOne({ where: { email } });
    if (existingAdmin) {
      return {
        error: true,
        message: 'Email already exists',
        statusCode: HttpStatus.CONFLICT,
        responseData: null,
      } as ErrorResponse;
    }
    
    // Generate password
    const generatedPassword = generateStrongPassword();
    // Hash password
    const passwordHash = await hashPassword(generatedPassword);

    // Create admin
    const admin = await this.adminModel.create({
      firstName,
      lastName,
      email,
      passwordHash,
      isActive: isActive === 1 ? true : false,
    });

    // Assign roles if provided
    if (roleIds && roleIds.length > 0) {
      const response = await this.assignRolesToAdmin(admin.id, roleIds);
      if (response.error) {
        return response;
      }
    }

    // Send login credentials email
    await this.mailService.sendAdminCredentials(email, generatedPassword, firstName, lastName);

    // Return admin with roles
    const AdminData = await this.findOne(admin.id) as unknown as Admin;
    return {
      error: false,
      message: 'Admin created successfully',
      statusCode: HttpStatus.OK,
      responseData: AdminData,
    } as ApiResponse<Admin>;
  }

  async findAll(): Promise<ApiResponse<Admin[]> | ErrorResponse> {
    this.logger.log('findAll() called');
    const AdminData = await this.adminModel.findAll({
      attributes: ['id', 'firstName', 'lastName', 'email', 'isActive', 'createdAt', 'updatedAt'],
      include: [
        {
          model: Role,
          attributes: ['id', 'name', 'description'],
          through: { attributes: [] },
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    if (!AdminData) {
      return {
        error: true,
        message: 'Data not found',
        statusCode: HttpStatus.NOT_FOUND,
        responseData: null,
      } as ErrorResponse;
    }

    return {
      error: false,
      message: 'Data fetched successfully',
      statusCode: HttpStatus.OK,
      responseData: AdminData,
    } as ApiResponse<Admin[]>;
  }

  async findOne(id: number): Promise<ApiResponse<Admin> | ErrorResponse> {
    const admin = await this.adminModel.findByPk(id, {
      attributes: ['id', 'firstName', 'lastName', 'email', 'isActive', 'createdAt', 'updatedAt'],
      include: [
        {
          model: Role,
          attributes: ['id', 'name', 'description'],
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
      } as ErrorResponse;
    }

    return {
      error: false,
      message: 'Admin found successfully',
      statusCode: HttpStatus.OK,
      responseData: admin,
    } as ApiResponse<Admin>;
  }

  async update(id: number, updateAdminDto: UpdateAdminDto): Promise<ApiResponse<Admin> | ErrorResponse> {
    this.logger.log(`update() called for admin id=${id}`);
    const admin = await this.adminModel.findByPk(id);

    if (!admin) {
      return {
        error: true,
        message: 'Admin not found',
        statusCode: HttpStatus.NOT_FOUND,
        responseData: null,
      } as ErrorResponse;
    }

    const { email, password, isActive, firstName, lastName, roleIds } = updateAdminDto;

    // Check if email is being changed and already exists
    if (email && email !== admin.email) {
      const existingAdmin = await this.adminModel.findOne({ where: { email } });
      if (existingAdmin) {
        return {
          error: true,
          message: 'Email already exists',
          statusCode: HttpStatus.CONFLICT,
          responseData: null,
        } as ErrorResponse;
      }
      admin.email = email;
    }

    // Update password if provided
    if (password) {
      admin.passwordHash = await hashPassword(password);
    }

    // Update isActive if provided
    if (typeof isActive === 'boolean') {
      admin.isActive = isActive;
    }
    if (firstName) {
      admin.firstName = firstName;
    }
    if (lastName) {
      admin.lastName = lastName;
    }
    if (roleIds) {
      this.logger.log(`Assigning roles to admin id=${id}, roleIds=${JSON.stringify(roleIds)}`);
      const response = await this.assignRolesToAdmin(id, roleIds);
      if (response.error) {
        return response;
      }
    }
    // if (permissionIds) {
    //   const response = await this.assignPermissionsToAdmin(id, permissionIds);
    //   if (response.error) {
    //     return response;
    //   }
    // }

    await admin.save();

    return this.findOne(id);
  }

  async remove(id: number): Promise<ApiResponse<null> | ErrorResponse> {
    const admin = await this.adminModel.findByPk(id);

    if (!admin) {
      return {
        error: true,
        message: 'Admin not found',
        statusCode: HttpStatus.NOT_FOUND,
        responseData: null,
      } as ErrorResponse;
    }

    // Prevent deleting the last super admin
    const superAdminRole = await this.roleModel.findOne({
      where: { name: 'super_admin' },
    });

    if (superAdminRole) {
      const adminRoles = await this.adminRoleModel.findAll({
        where: { adminId: id, roleId: superAdminRole.id },
      });

      if (adminRoles.length > 0) {
        const superAdminCount = await this.adminRoleModel.count({
          where: { roleId: superAdminRole.id },
        });

        if (superAdminCount <= 1) {
          return {
            error: true,
            message: 'Cannot delete the last super admin',
            statusCode: HttpStatus.BAD_REQUEST,
            responseData: null,
          } as ErrorResponse;
        }
      }
    }

    await admin.destroy();

    return {
      error: false,
      message: 'Admin deleted successfully',
      statusCode: HttpStatus.NO_CONTENT,
      responseData: null,
    } as ApiResponse<null>;
  }

  async assignRoles(id: number, assignRolesDto: AssignRolesDto): Promise<ApiResponse<Admin> | ErrorResponse> {
    const admin = await this.adminModel.findByPk(id);

    if (!admin) {
      return {
        error: true,
        message: 'Admin not found',
        statusCode: HttpStatus.NOT_FOUND,
        responseData: null,
      } as ErrorResponse;
    }

    const response = await this.assignRolesToAdmin(id, assignRolesDto.roleIds);
    if (response.error) {
      return response;
    }

    const AdminData = await this.findOne(id) as unknown as Admin;
    return {
      error: false,
      message: 'Roles assigned successfully',
      statusCode: HttpStatus.OK,
      responseData: AdminData,
    } as ApiResponse<Admin>;
  }

  private async assignRolesToAdmin(adminId: number, roleIds: number[]): Promise<ApiResponse<null> | ErrorResponse> {
    // Validate all role IDs exist
    const roles = await this.roleModel.findAll({
      where: { id: roleIds },
    });

    if (roles.length !== roleIds.length) {
      return {
        error: true,
        message: 'One or more role IDs are invalid',
        statusCode: HttpStatus.BAD_REQUEST,
        responseData: null,
      } as ErrorResponse;
    }

    // Remove existing roles
    await this.adminRoleModel.destroy({ where: { adminId } });

    // Assign new roles
    const adminRoles = roleIds.map((roleId) => ({
      adminId,
      roleId,
    }));

    await this.adminRoleModel.bulkCreate(adminRoles as { adminId: number; roleId: number }[]);

    return {
      error: false,
      message: 'Roles assigned successfully',
      statusCode: HttpStatus.OK,
      responseData: null,
    } as ApiResponse<null>;
  }
}
