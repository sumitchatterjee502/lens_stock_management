import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import { QueryActivityLogDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('admin/activity-logs')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get()
  @Roles('super_admin', 'admin')
  @Permissions('activitylog:read')
  async findAll(@Query() queryDto: QueryActivityLogDto) {
    return this.activityLogsService.findAll(queryDto);
  }

  @Get('modules')
  @Roles('super_admin', 'admin')
  @Permissions('activitylog:read')
  async getModules() {
    return this.activityLogsService.getModules();
  }

  @Get('admin/:adminId')
  @Roles('super_admin', 'admin')
  @Permissions('activitylog:read')
  async getAdminActivity(
    @Param('adminId', ParseIntPipe) adminId: number,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : 10;
    return this.activityLogsService.getAdminActivity(adminId, parsedLimit);
  }

  @Get(':id')
  @Roles('super_admin', 'admin')
  @Permissions('activitylog:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.activityLogsService.findOne(id);
  }
}
