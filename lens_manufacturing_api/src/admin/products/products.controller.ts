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
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import {
  CreateProductDto,
  UpdateProductDto,
  SearchProductDto,
  ImportProductDto,
} from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';

@Controller('admin/products')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Permissions('product:create')
  async create(
    @Body() createProductDto: CreateProductDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.productsService.create(createProductDto, admin.id);
  }

  @Post('import-excel')
  @Permissions('product:create')
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (_req, file, callback) => {
        const allowedMimes = [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
          'text/csv',
        ];
        if (allowedMimes.includes(file.mimetype)) {
          callback(null, true);
        } else {
          callback(
            new BadRequestException(
              'Only Excel files (.xlsx, .xls, .csv) are allowed',
            ),
            false,
          );
        }
      },
      limits: { fileSize: 15 * 1024 * 1024 }, // 10MB
    }),
  )
  async importExcel(
    @UploadedFile() file: Express.Multer.File,
    @Body() importProductDto: ImportProductDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.productsService.importFromExcel(
      file,
      importProductDto.categoryId,
      admin.id,
    );
  }

  @Get('count')
  @Permissions('product:read')
  async getCount() {
    return this.productsService.getCount();
  }

  @Get('count-by-category')
  @Permissions('product:read')
  async getCountByCategory() {
    return this.productsService.getCountByCategory();
  }

  @Get()
  @Permissions('product:read')
  async findAll(@Query() searchDto: SearchProductDto) {
    return this.productsService.findAll(searchDto);
  }

  @Get('category/:categoryId')
  @Permissions('product:read')
  async findAllByCategoryId(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Query() searchDto: SearchProductDto,
  ) {
    return this.productsService.findAllByCategoryId(categoryId, searchDto);
  }

  @Get(':id')
  @Permissions('product:read')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  @Permissions('product:update')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentAdmin() admin: Admin,
  ) {
    return this.productsService.update(id, updateProductDto, admin.id);
  }

  @Delete(':id')
  @Permissions('product:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.productsService.remove(id);
  }
}
