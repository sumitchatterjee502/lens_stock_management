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
import { SubCategoriesService } from './sub-categories.service';
import { CreateSubCategoryDto, UpdateSubCategoryDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';

@Controller('admin/sub-categories')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class SubCategoriesController {
  constructor(private readonly subCategoriesService: SubCategoriesService) {}

  @Post()
  @Permissions('subcategory:create')
  async create(
    @Body() createSubCategoryDto: CreateSubCategoryDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.subCategoriesService.create(createSubCategoryDto, admin.id);
  }

  @Get()
  @Permissions('subcategory:read')
  async findAll() {
    return this.subCategoriesService.findAll();
  }

  @Get(':id')
  @Permissions('subcategory:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.subCategoriesService.findOne(id);
  }

  @Post(':id')
  @Permissions('subcategory:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSubCategoryDto: UpdateSubCategoryDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.subCategoriesService.update(id, updateSubCategoryDto, admin.id);
  }

  @Delete(':id')
  @Permissions('subcategory:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.subCategoriesService.remove(id);
  }
}
