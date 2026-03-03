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
import { CoatingsService } from './coatings.service';
import { CreateCoatingDto, UpdateCoatingDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';

@Controller('admin/coatings')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class CoatingsController {
  constructor(private readonly coatingsService: CoatingsService) {}

  @Post()
  @Permissions('coating:create')
  async create(
    @Body() createCoatingDto: CreateCoatingDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.coatingsService.create(createCoatingDto, admin.id);
  }

  @Get()
  @Permissions('coating:read')
  async findAll() {
    return this.coatingsService.findAll();
  }

  @Get(':id')
  @Permissions('coating:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.coatingsService.findOne(id);
  }

  @Post(':id')
  @Permissions('coating:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCoatingDto: UpdateCoatingDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.coatingsService.update(id, updateCoatingDto, admin.id);
  }

  @Delete(':id')
  @Permissions('coating:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.coatingsService.remove(id);
  }
}
