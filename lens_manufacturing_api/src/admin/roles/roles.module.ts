import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { Role } from '../../models/role.model';
import { Permission } from '../../models/permission.model';
import { RolePermission } from '../../models/role-permission.model';
import { AdminRole } from '../../models/admin-role.model';

@Module({
  imports: [SequelizeModule.forFeature([Role, Permission, RolePermission, AdminRole])],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
