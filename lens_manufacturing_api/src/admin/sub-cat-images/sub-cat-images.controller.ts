import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { SubCatImagesService } from './sub-cat-images.service';
import { CreateSubCatImageDto, UpdateSubCatImageDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';

const imageFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) => {
  if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
    return callback(new BadRequestException('Only image files are allowed'), false);
  }
  callback(null, true);
};

const storage = diskStorage({
  destination: './uploads/sub-categories',
  filename: (_req, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = extname(file.originalname);
    callback(null, `subcat-${uniqueSuffix}${ext}`);
  },
});

@Controller('admin/sub-cat-images')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class SubCatImagesController {
  constructor(private readonly subCatImagesService: SubCatImagesService) {}

  @Post()
  @Permissions('subcategory:update')
  @UseInterceptors(
    FileInterceptor('image', {
      storage,
      fileFilter: imageFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async create(
    @Body() createSubCatImageDto: CreateSubCatImageDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.subCatImagesService.create(createSubCatImageDto, file, admin.id);
  }

  @Get()
  @Permissions('subcategory:read')
  async findAll(@Query('subCategoryId') subCategoryId?: string) {
    const parsedId = subCategoryId ? parseInt(subCategoryId, 10) : undefined;
    return this.subCatImagesService.findAll(parsedId);
  }

  @Get(':id')
  @Permissions('subcategory:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.subCatImagesService.findOne(id);
  }

  @Put(':id')
  @Permissions('subcategory:update')
  @UseInterceptors(
    FileInterceptor('image', {
      storage,
      fileFilter: imageFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSubCatImageDto: UpdateSubCatImageDto,
    @CurrentAdmin() admin: Admin,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.subCatImagesService.update(id, updateSubCatImageDto, admin.id, file);
  }

  @Put(':id/set-primary')
  @Permissions('subcategory:update')
  async setPrimary(
    @Param('id', ParseIntPipe) id: number,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.subCatImagesService.setPrimary(id, admin.id);
  }

  @Delete(':id')
  @Permissions('subcategory:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.subCatImagesService.remove(id);
  }
}
