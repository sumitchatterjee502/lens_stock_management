import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';
import { multerImageOptions } from '../../common/utils/file-upload.util';

@Controller('admin/categories')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @Permissions('category:create')
  @UseInterceptors(
    AnyFilesInterceptor(multerImageOptions('categories', 'cat')),
  )
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentAdmin() admin: Admin,
  ) {
    const fileList = files ?? [];
    return this.categoriesService.create(
      createCategoryDto,
      admin.id,
      fileList,
    );
  }

  @Get()
  @Permissions('category:read')
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  @Permissions('category:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  @Post(':id')
  @Permissions('category:update')
  @UseInterceptors(
    AnyFilesInterceptor(multerImageOptions('categories', 'cat')),
  )
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentAdmin() admin: Admin,
  ) {
    const fileList = files ?? [];
    return this.categoriesService.update(id, updateCategoryDto, admin.id, fileList);
  }

  @Delete(':id')
  @Permissions('category:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.categoriesService.remove(id);
  }
}
