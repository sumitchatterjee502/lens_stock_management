import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Banner } from '../../models/banner.model';
import { CategoryMaster } from '../../models/category-master.model';
import { CategoryMasterImage, CategoryMasterImageStatus } from '../../models/category-master-image.model';

export interface HomeBanner {
  id: number;
  title: string;
  image: string;
}

export interface HomeCategory {
  id: number;
  name: string;
  icon: string;
}

export interface HomeBrand {
  id: number;
  name: string;
  logo: string;
}

export interface HomeResponseData {
  banners: HomeBanner[];
  categories: HomeCategory[];
  brands: HomeBrand[];
  cart_count: number;
}

@Injectable()
export class HomeService {
  constructor(
    @InjectModel(Banner)
    private readonly bannerModel: typeof Banner,
    @InjectModel(CategoryMaster)
    private readonly categoryModel: typeof CategoryMaster,
    @InjectModel(CategoryMasterImage)
    private readonly categoryImageModel: typeof CategoryMasterImage,
    private readonly configService: ConfigService,
  ) {}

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

  async getHomeData(_userId?: number): Promise<HomeResponseData> {
    const baseUrl = this.getBaseUrl();

    const [banners, categories, categoryImages] = await Promise.all([
      this.bannerModel.findAll({
        where: { status: true },
        attributes: ['id', 'image'],
        order: [['id', 'ASC']],
      }),
      this.categoryModel.findAll({
        where: { status: true },
        attributes: ['id', 'name'],
        order: [['name', 'ASC']],
      }),
      this.categoryImageModel.findAll({
        where: { status: CategoryMasterImageStatus.ACTIVE },
        attributes: ['categoryId', 'image'],
        order: [['categoryId', 'ASC'], ['id', 'ASC']],
      }),
    ]);

    const firstImageByCategoryId = new Map<number, string>();
    for (const row of categoryImages) {
      if (!firstImageByCategoryId.has(row.categoryId)) {
        firstImageByCategoryId.set(row.categoryId, row.image);
      }
    }

    const homeBanners: HomeBanner[] = banners.map((b) => ({
      id: b.id,
      title: 'Contact Lenses',
      image: this.toAbsoluteUrl(b.image),
    }));

    const homeCategories: HomeCategory[] = categories.map((cat) => {
      const imagePath = firstImageByCategoryId.get(cat.id);
      const icon = imagePath
        ? this.toAbsoluteUrl(imagePath)
        : `${baseUrl}/icons/default.png`;
      return {
        id: cat.id,
        name: cat.name,
        icon,
      };
    });

    const homeBrands: HomeBrand[] = [
      { id: 1, name: 'KODAK Lens', logo: `https://img.freepik.com/premium-vector/logo-eye-lens-company-name_698417-256.jpg` },
      { id: 2, name: 'Lenskart', logo: `https://img.freepik.com/premium-vector/modern-photography-studio-logo-free-vector_545399-270.jpg` },
    ];

    return {
      banners: homeBanners,
      categories: homeCategories,
      brands: homeBrands,
      cart_count: 0,
    };
  }
}
