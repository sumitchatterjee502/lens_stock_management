import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Op, Sequelize } from 'sequelize';
import { CategoryMaster } from '../../models/category-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { Product } from '../../models/product.model';
import { Banner } from '../../models/banner.model';
import { SearchProductDto, GetProductsByCategoryDto } from './dto';

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductListItem {
  id: number;
  name: string;
  image: string;
  price: number;
  discountPrice: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductsByCategoryResponse {
  data: ProductListItem[];
  categoryId: number;
  cart_count: number;
}

@Injectable()
export class CatalogService {
  constructor(
    @InjectModel(CategoryMaster)
    private readonly categoryModel: typeof CategoryMaster,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
    @InjectModel(CoatingMaster)
    private readonly coatingModel: typeof CoatingMaster,
    @InjectModel(Product)
    private readonly productModel: typeof Product,
    @InjectModel(Banner)
    private readonly bannerModel: typeof Banner,
    private readonly configService: ConfigService,
  ) {}

  async findAllCategories() {
    return this.categoryModel.findAll({
      where: { status: true },
      attributes: ['id', 'name', 'code'],
      order: [['name', 'ASC']],
    });
  }

  async findAllSubCategories() {
    return this.subCategoryModel.findAll({
      where: { status: true },
      attributes: [
        'id',
        'name',
        'code',
        'details',
        'description',
        'stockGroup',
        'categoryId',
        [
          Sequelize.literal(
            '(SELECT MIN(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'minPrice',
        ],
        [
          Sequelize.literal(
            '(SELECT MAX(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'maxPrice',
        ],
      ],
      include: [
        {
          model: SubCatImage,
          as: 'images',
          where: { status: true },
          attributes: ['id', 'image', 'isPrimary', 'sortOrder'],
          required: false,
        },
      ],
      order: [['name', 'ASC']],
    });
  }

  async findSubCategoriesBySubCategoryId(subCategoryId: number) {
    const subCategory = await this.subCategoryModel.findByPk(subCategoryId, {
      attributes: [
        'id',
        'name',
        'code',
        'details',
        'description',
        'stockGroup',
        'categoryId',
        'coatingId',
        [
          Sequelize.literal(
            '(SELECT MIN(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'minPrice',
        ],
        [
          Sequelize.literal(
            '(SELECT MAX(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'maxPrice',
        ],
      ],
      include: [
        {
          model: SubCatImage,
          as: 'images',
          where: { status: true },
          attributes: [
            'id', 
            'image', 
            'isPrimary', 
            'sortOrder',
          ],
          required: false,
        },
      ],
    });
    if (!subCategory) {
      throw new NotFoundException(`Sub-category with ID ${subCategoryId} not found`);
    }
    return {
      id: subCategory.id,
      name: subCategory.name,
      code: subCategory.code,
      categoryId: subCategory.categoryId,
      coatingId: subCategory.coatingId,
      details: subCategory.details,
      description: subCategory.description,
      minPrice: subCategory.get('minPrice'),
      maxPrice: subCategory.get('maxPrice'),
      images: subCategory.images.map((image) => ({
        id: image.id,
        image: image.image,
        isPrimary: image.isPrimary,
        sortOrder: image.sortOrder,
      })),
    };
  }

  async findSubCategoriesByCategoryId(categoryId: number) {
    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    return this.subCategoryModel.findAll({
      where: { categoryId, status: true },
      attributes: [
        'id',
        'name',
        'code',
        'categoryId',
        'coatingId',
        'details',
        'description',
        'stockGroup',
        [
          Sequelize.literal(
            '(SELECT MIN(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'minPrice',
        ],
        [
          Sequelize.literal(
            '(SELECT MAX(price) FROM products WHERE products.subCategoryId = SubCategoryMaster.id AND products.status = true)',
          ),
          'maxPrice',
        ],
      ],
      include: [
        {
          model: SubCatImage,
          as: 'images',
          where: { status: true },
          attributes: ['id', 'image', 'isPrimary', 'sortOrder'],
          required: false,
        },
        {
          model: CoatingMaster,
          as: 'coating',
          attributes: ['id', 'name', 'code'],
        },
      ],
      order: [
        ['name', 'ASC'],
        [{ model: SubCatImage, as: 'images' }, 'sortOrder', 'ASC'],
      ],
    });
  }

  async findAllCoatings() {
    return this.coatingModel.findAll({
      where: { status: true },
      attributes: ['id', 'name', 'code'],
      order: [['name', 'ASC']],
    });
  }

  async findAllProducts(searchDto: SearchProductDto): Promise<PaginatedResponse<Product>> {
    const {
      search,
      name,
      categoryId,
      subCategoryId,
      coatingId,
      eyeType,
      sph,
      cyl,
      page = 1,
      limit = 10,
      sortBy = 'name',
      sortOrder = 'ASC',
    } = searchDto;

    const where: Record<string, unknown> = { status: true };

    if (search) {
      where[Op.or as unknown as string] = [
        { name: { [Op.like]: `%${search}%` } },
        { skuCode: { [Op.like]: `%${search}%` } },
        { skuName: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { groupName: { [Op.like]: `%${search}%` } },
      ];
    }

    if (name) where.name = { [Op.like]: `%${name}%` };
    if (categoryId) where.categoryId = categoryId;
    if (subCategoryId) where.subCategoryId = subCategoryId;
    if (coatingId) where.coatingId = coatingId;
    if (eyeType) where.eyeType = eyeType;
    if (sph !== undefined) where.sph = sph;
    if (cyl !== undefined) where.cyl = cyl;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.productModel.findAndCountAll({
      where,
      attributes: [
        'id',
        'name',
        'skuCode',
        'skuName',
        'description',
        'details',
        'groupName',
        'barCodeNo',
        'qty',
        'price',
        'eyeType',
        'sph',
        'cyl',
        'add',
        'axis',
      ],
      include: [
        { model: CoatingMaster, attributes: ['id', 'name', 'code'] },
        { model: CategoryMaster, attributes: ['id', 'name', 'code'] },
        {
          model: SubCategoryMaster,
          attributes: ['id', 'name', 'code'],
          include: [
            {
              model: SubCatImage,
              as: 'images',
              where: { status: true },
              attributes: ['id', 'image', 'isPrimary', 'sortOrder'],
              required: false,
            },
          ],
        },
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset,
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  async findProductById(id: number): Promise<Product> {
    const product = await this.productModel.findOne({
      where: { id, status: true },
      attributes: [
        'id',
        'name',
        'skuCode',
        'skuName',
        'description',
        'details',
        'groupName',
        'barCodeNo',
        'qty',
        'price',
        'eyeType',
        'sph',
        'cyl',
        'add',
        'axis',
      ],
      include: [
        { model: CoatingMaster, attributes: ['id', 'name', 'code'] },
        { model: CategoryMaster, attributes: ['id', 'name', 'code'] },
        {
          model: SubCategoryMaster,
          attributes: ['id', 'name', 'code'],
          include: [
            {
              model: SubCatImage,
              as: 'images',
              where: { status: true },
              attributes: ['id', 'image', 'isPrimary', 'sortOrder'],
              required: false,
            },
          ],
        },
      ],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async findVariationsBySubCategoryId(subCategoryId: number) {
    const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
    if (!subCategory) {
      throw new NotFoundException(
        `Sub-category with ID ${subCategoryId} not found`,
      );
    }

    const baseWhere = { subCategoryId, status: true };

    const rightEyeProducts = await this.productModel.findAll({
      where: { ...baseWhere, eyeType: 'RE' },
      attributes: ['sph', 'cyl', 'add', 'axis'],
      raw: true,
    });

    const leftEyeProducts = await this.productModel.findAll({
      where: { ...baseWhere, eyeType: 'LE' },
      attributes: ['sph', 'cyl', 'add', 'axis'],
      raw: true,
    });

    const extractDistinct = (products: any[], field: string): number[] => {
      const values = products
        .map((p) => p[field])
        .filter((v) => v !== null && v !== undefined);
      return [...new Set(values.map(Number))].sort((a, b) => a - b);
    };

    return {
      subCategory: {
        id: subCategory.id,
        name: subCategory.name,
        code: subCategory.code,
      },
      rightEye: {
        sph: extractDistinct(rightEyeProducts, 'sph'),
        cyl: extractDistinct(rightEyeProducts, 'cyl'),
        add: extractDistinct(rightEyeProducts, 'add'),
        axis: extractDistinct(rightEyeProducts, 'axis'),
      },
      leftEye: {
        sph: extractDistinct(leftEyeProducts, 'sph'),
        cyl: extractDistinct(leftEyeProducts, 'cyl'),
        add: extractDistinct(leftEyeProducts, 'add'),
        axis: extractDistinct(leftEyeProducts, 'axis'),
      },
    };
  }

  async findAllBanners(): Promise<Banner[]> {
    return this.bannerModel.findAll({
      where: { status: true },
      attributes: ['id', 'image', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
  }

  private getBaseUrl(): string {
    return this.configService.get<string>('baseUrl') || 'http://localhost:3000';
  }

  private toAbsoluteUrl(pathOrUrl: string): string {
    if (!pathOrUrl) return '';
    const base = this.getBaseUrl().replace(/\/$/, '');
    if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
      return pathOrUrl;
    }
    const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
    return `${base}${path}`;
  }

  async getProductsByCategory(
    dto: GetProductsByCategoryDto,
  ): Promise<ProductsByCategoryResponse> {
    const { categoryId } = dto;

    // Verify category exists
    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    // Fetch products with subcategory images
    const products = await this.productModel.findAll({
      where: {
        categoryId,
        status: true,
      },
      attributes: [
        'id',
        'name',
        'price',
        'createdAt',
        'updatedAt',
        'subCategoryId',
      ],
      include: [
        {
          model: SubCategoryMaster,
          as: 'subCategory',
          attributes: ['id'],
          required: false,
          include: [
            {
              model: SubCatImage,
              as: 'images',
              where: { status: true },
              attributes: ['image', 'isPrimary', 'sortOrder'],
              required: false,
            },
          ],
        },
      ],
      order: [['name', 'ASC']],
    });

    const baseUrl = this.getBaseUrl();

    // Transform products to the required format
    const productList: ProductListItem[] = products.map((product) => {
      // Get first primary image, or first image, or default
      let imageUrl = `${baseUrl}/products/default.png`;
      if (product.subCategory?.images && product.subCategory.images.length > 0) {
        const primaryImage = product.subCategory.images.find((img) => img.isPrimary);
        const firstImage = primaryImage || product.subCategory.images[0];
        if (firstImage?.image) {
          imageUrl = this.toAbsoluteUrl(firstImage.image);
        }
      }

      const price = Number(product.price) || 0;
      // For now, discountPrice is same as price (can be modified later)
      const discountPrice = price;

      return {
        id: product.id,
        name: product.name,
        image: imageUrl,
        price: price,
        discountPrice: discountPrice,
        currency: 'INR',
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      };
    });

    return {
      data: productList,
      categoryId,
      cart_count: 0,
    };
  }
}
