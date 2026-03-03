import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { SearchProductDto } from './dto';

@Controller('users/catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('categories')
  async getCategories() {
    return this.catalogService.findAllCategories();
  }

  @Get('sub-categories')
  async getSubCategories() {
    return this.catalogService.findAllSubCategories();
  }

  @Get('categories/:categoryId/sub-categories')
  async getSubCategoriesByCategoryId(
    @Param('categoryId', ParseIntPipe) categoryId: number,
  ) {
    return this.catalogService.findSubCategoriesByCategoryId(categoryId);
  }

  @Get('sub-categories/:subCategoryId')
  async getSubCategoryById(@Param('subCategoryId', ParseIntPipe) subCategoryId: number) {
    return this.catalogService.findSubCategoriesBySubCategoryId(subCategoryId);
  }

  @Get('coatings')
  async getCoatings() {
    return this.catalogService.findAllCoatings();
  }

  @Get('products')
  async getProducts(@Query() searchDto: SearchProductDto) {
    return this.catalogService.findAllProducts(searchDto);
  }

  @Get('products/:id')
  async getProductById(@Param('id', ParseIntPipe) id: number) {
    return this.catalogService.findProductById(id);
  }

  @Get('sub-categories/:subCategoryId/variations')
  async getVariations(
    @Param('subCategoryId', ParseIntPipe) subCategoryId: number,
  ) {
    return this.catalogService.findVariationsBySubCategoryId(subCategoryId);
  }

  @Get('banners')
  async getBanners() {
    return this.catalogService.findAllBanners();
  }
}
