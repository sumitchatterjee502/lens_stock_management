import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BannersService } from './banners.service';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';
import { multerImageOptions } from '../../common/utils/file-upload.util';

@Controller('admin/banners')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @Permissions('banner:create')
  @UseInterceptors(
    FileInterceptor('image', multerImageOptions('banners', 'banner')),
  )
  async create(
    @Body() createBannerDto: CreateBannerDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentAdmin() admin: Admin,
  ) {
    if (!file) {
      throw new BadRequestException('Banner image is required. Please send the file as multipart/form-data with field name "image".');
    }
    return this.bannersService.create(file, admin.id, createBannerDto.status);
  }

  @Get()
  @Permissions('banner:read')
  async findAll() {
    return this.bannersService.findAll();
  }

  @Get(':id')
  @Permissions('banner:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bannersService.findOne(id);
  }

  @Put(':id')
  @Permissions('banner:update')
  @UseInterceptors(
    FileInterceptor('image', multerImageOptions('banners', 'banner')),
  )
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBannerDto: UpdateBannerDto,
    @CurrentAdmin() admin: Admin,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.bannersService.update(id, updateBannerDto, admin.id, file);
  }

  @Delete(':id')
  @Permissions('banner:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.bannersService.remove(id);
  }
}
