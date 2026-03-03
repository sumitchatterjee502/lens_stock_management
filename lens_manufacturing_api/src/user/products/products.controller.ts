import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ProductsService } from '../../admin/products/products.service';
import { SearchProductDto } from '../../admin/products/dto';

@Controller('users/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async findAll(@Query() searchDto: SearchProductDto) {
    return this.productsService.findAll(searchDto);
  }

  @Get('category/:categoryId')
  async findAllByCategoryId(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Query() searchDto: SearchProductDto,
  ) {
    return this.productsService.findAllByCategoryId(categoryId, searchDto);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }
}