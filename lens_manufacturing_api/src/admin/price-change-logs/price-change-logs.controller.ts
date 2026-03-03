import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { PriceChangeLogsService } from './price-change-logs.service';
import { QueryPriceChangeLogDto } from './dto';
import { AdminJwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@Controller('admin/price-change-logs')
@UseGuards(AdminJwtGuard, RolesGuard, PermissionsGuard)
export class PriceChangeLogsController {
  constructor(private readonly priceChangeLogsService: PriceChangeLogsService) {}

  @Get()
  @Permissions('product:read')
  async findAll(@Query() queryDto: QueryPriceChangeLogDto) {
    return this.priceChangeLogsService.findAll(queryDto);
  }

  @Get('top-changed')
  @Permissions('product:read')
  async getTopChangedProducts(@Query('limit') limit?: string) {
    const parsedLimit = limit ? parseInt(limit, 10) : 10;
    return this.priceChangeLogsService.getTopChangedProducts(parsedLimit);
  }

  @Get('product/:productId')
  @Permissions('product:read')
  async findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.priceChangeLogsService.findByProduct(productId);
  }

  @Get('product/:productId/trend')
  @Permissions('product:read')
  async getPriceTrend(@Param('productId', ParseIntPipe) productId: number) {
    return this.priceChangeLogsService.getPriceTrend(productId);
  }
}
