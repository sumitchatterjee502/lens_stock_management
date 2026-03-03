import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdminsService } from './admins.service';
import { CreateAdminDto, UpdateAdminDto, AssignRolesDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { ApiResponse, ErrorResponse } from '../../common/interfaces/response';

@Controller('admin/admins')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Post()
  @Roles('super_admin')
  @Permissions('admin:create')
  async create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminsService.create(createAdminDto);
  }

  @Get()
  @Permissions('admin:read')
  async findAll() {
    return this.adminsService.findAll();
  }

  @Get(':id')
  @Permissions('admin:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.adminsService.findOne(id);
  }

  @Post(':id')
  @Roles('super_admin')
  @Permissions('admin:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAdminDto: UpdateAdminDto,
  ) {
    return this.adminsService.update(id, updateAdminDto);
  }

  @Delete(':id')
  @Roles('super_admin')
  @Permissions('admin:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.adminsService.remove(id);
  }

  @Post(':id/roles')
  @Roles('super_admin')
  @Permissions('admin:update')
  async assignRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignRolesDto: AssignRolesDto,
  ) {
    return this.adminsService.assignRoles(id, assignRolesDto);
  }
}
