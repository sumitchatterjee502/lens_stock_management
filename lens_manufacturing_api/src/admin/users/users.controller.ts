import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { SearchUserDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@Controller('admin/users')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('admin:read')
  async findAll(@Query() searchDto: SearchUserDto) {
    return this.usersService.findAll(searchDto);
  }
}
