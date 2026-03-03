import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, fn, col, literal } from 'sequelize';
import * as XLSX from 'xlsx';
import { Product } from '../../models/product.model';
import { CoatingMaster } from '../../models/coating-master.model';
import { CategoryMaster } from '../../models/category-master.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { PriceChangeLog } from '../../models/price-change-log.model';
import { Admin } from '../../models/admin.model';
import { CreateProductDto, UpdateProductDto, SearchProductDto } from './dto';
import { PaginatedResponse } from '../../common/interfaces';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product)
    private readonly productModel: typeof Product,
    @InjectModel(CoatingMaster)
    private readonly coatingModel: typeof CoatingMaster,
    @InjectModel(CategoryMaster)
    private readonly categoryModel: typeof CategoryMaster,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
    @InjectModel(PriceChangeLog)
    private readonly priceChangeLogModel: typeof PriceChangeLog,
  ) {}

  async create(
    createProductDto: CreateProductDto,
    adminId: number,
  ): Promise<{ rightEye: Product; leftEye: Product }> {
    const {
      name,
      skuCode: baseSkuCode,
      skuName: baseSkuName,
      description,
      details,
      groupName,
      coatingId,
      categoryId,
      subCategoryId,
      eyeType: eyeTypeArray,
      qty = 0,
      price = 0,
      shortfall = 0,
      status = true,
      importType = 'manual',
    } = createProductDto;

    // Extract right eye and left eye from eyeType array (must have both)
    let rightEyeData: CreateProductDto['eyeType'][0]['rightEye'] | null = null;
    let leftEyeData: CreateProductDto['eyeType'][0]['leftEye'] | null = null;

    for (const item of eyeTypeArray) {
      if (item.rightEye) rightEyeData = item.rightEye;
      if (item.leftEye) leftEyeData = item.leftEye;
    }

    if (!rightEyeData) {
      throw new BadRequestException(
        'Right eye details are required. Provide rightEye in eyeType.',
      );
    }
    if (!leftEyeData) {
      throw new BadRequestException(
        'Left eye details are required. Provide leftEye in eyeType.',
      );
    }

    // Barcodes must be unique and different from each other
    const rightBarcode = rightEyeData.barCodeNo?.trim() ?? '';
    const leftBarcode = leftEyeData.barCodeNo?.trim() ?? '';

    if (!rightBarcode || !leftBarcode) {
      throw new BadRequestException(
        'Both right eye and left eye must have a barCodeNo.',
      );
    }
    if (rightBarcode === leftBarcode) {
      throw new BadRequestException(
        'Right eye and left eye must have different barcode numbers.',
      );
    }

    const existingRightBarcode = await this.productModel.findOne({
      where: { barCodeNo: rightBarcode },
    });
    if (existingRightBarcode) {
      throw new ConflictException(
        `Bar Code already exists for right eye: ${rightBarcode}`,
      );
    }

    const existingLeftBarcode = await this.productModel.findOne({
      where: { barCodeNo: leftBarcode },
    });
    if (existingLeftBarcode) {
      throw new ConflictException(
        `Bar Code already exists for left eye: ${leftBarcode}`,
      );
    }

    // SKU codes must be unique per row: base-RE and base-LE (never same as another eye option)
    const skuCodeRE = `${baseSkuCode}-RE`;
    const skuCodeLE = `${baseSkuCode}-LE`;

    const existingSkuRE = await this.productModel.findOne({
      where: { skuCode: skuCodeRE },
    });
    if (existingSkuRE) {
      throw new ConflictException(
        `SKU Code already exists for right eye: ${skuCodeRE}`,
      );
    }

    const existingSkuLE = await this.productModel.findOne({
      where: { skuCode: skuCodeLE },
    });
    if (existingSkuLE) {
      throw new ConflictException(
        `SKU Code already exists for left eye: ${skuCodeLE}`,
      );
    }

    if (coatingId) {
      const coating = await this.coatingModel.findByPk(coatingId);
      if (!coating) {
        throw new BadRequestException('Coating not found');
      }
    }

    if (categoryId) {
      const category = await this.categoryModel.findByPk(categoryId);
      if (!category) {
        throw new BadRequestException('Category not found');
      }
    }

    if (subCategoryId) {
      const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
      if (!subCategory) {
        throw new BadRequestException('Sub-category not found');
      }
    }

    const commonFields = {
      name,
      description,
      details,
      groupName,
      coatingId,
      categoryId,
      subCategoryId,
      status,
      importType,
      createdBy: adminId,
      updatedBy: adminId,
    };

    const rightEyeProduct = await this.productModel.create({
      ...commonFields,
      skuCode: skuCodeRE,
      skuName: baseSkuName ? `${baseSkuName} Right Eye` : `${name} Right Eye`,
      barCodeNo: rightBarcode,
      qty,
      price,
      shortfall,
      eyeType: 'RE',
      sph: rightEyeData.sph ?? null,
      cyl: rightEyeData.cyl ?? null,
      add: rightEyeData.add ?? null,
      axis: rightEyeData.axis ?? null,
    } as Product);

    const leftEyeProduct = await this.productModel.create({
      ...commonFields,
      skuCode: skuCodeLE,
      skuName: baseSkuName ? `${baseSkuName} Left Eye` : `${name} Left Eye`,
      barCodeNo: leftBarcode,
      qty,
      price,
      shortfall,
      eyeType: 'LE',
      sph: leftEyeData.sph ?? null,
      cyl: leftEyeData.cyl ?? null,
      add: leftEyeData.add ?? null,
      axis: leftEyeData.axis ?? null,
    } as Product);

    return {
      rightEye: await this.findOne(rightEyeProduct.id),
      leftEye: await this.findOne(leftEyeProduct.id),
    };
  }

  async getCount(): Promise<{ count: number }> {
    const count = await this.productModel.count();
    return { count };
  }

  async getCountByCategory(): Promise<
    Array<{
      categoryId: number | null;
      categoryName: string;
      categoryCode: string | null;
      count: number;
    }>
  > {
    const results = await this.productModel.findAll({
      attributes: [
        'categoryId',
        [fn('COUNT', col('Product.id')), 'count'],
      ],
      include: [
        {
          model: CategoryMaster,
          attributes: ['id', 'name', 'code'],
          required: false,
        },
      ],
      group: ['Product.categoryId', 'category.id'],
      raw: false,
    });

    return results.map((result: any) => {
      const countValue = result.get('count');
      return {
        categoryId: result.categoryId || null,
        categoryName: result.category?.name || 'Uncategorized',
        categoryCode: result.category?.code || null,
        count: typeof countValue === 'number' ? countValue : parseInt(String(countValue), 10) || 0,
      };
    });
  }

  async findAll(
    searchDto: SearchProductDto,
  ): Promise<PaginatedResponse<Product>> {
    const {
      search,
      name,
      skuCode,
      skuName,
      barCodeNo,
      groupName,
      coatingId,
      categoryId,
      subCategoryId,
      eyeType,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = searchDto;

    const where: Record<string, unknown> = {};

    if (search) {
      where[Op.or as unknown as string] = [
        { name: { [Op.like]: `%${search}%` } },
        { skuCode: { [Op.like]: `%${search}%` } },
        { skuName: { [Op.like]: `%${search}%` } },
        { barCodeNo: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { groupName: { [Op.like]: `%${search}%` } },
      ];
    }

    if (name) where.name = { [Op.like]: `%${name}%` };
    if (skuCode) where.skuCode = { [Op.like]: `%${skuCode}%` };
    if (skuName) where.skuName = { [Op.like]: `%${skuName}%` };
    if (barCodeNo) where.barCodeNo = { [Op.like]: `%${barCodeNo}%` };
    if (groupName) where.groupName = { [Op.like]: `%${groupName}%` };
    if (coatingId) where.coatingId = coatingId;
    if (categoryId) where.categoryId = categoryId;
    if (subCategoryId) where.subCategoryId = subCategoryId;
    if (eyeType) where.eyeType = eyeType;
    if (typeof status === 'boolean') where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.productModel.findAndCountAll({
      where,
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
              required: false,
              where: { isPrimary: true, status: true },
              attributes: ['id', 'image', 'isPrimary'],
              separate: true,
              limit: 1,
            },
          ],
        },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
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

  /**
   * Find all products by category ID with pagination.
   * Includes CoatingMaster, CategoryMaster, SubCategoryMaster (with primary image), Admin creator/updater.
   */
  async findAllByCategoryId(
    categoryId: number,
    searchDto: SearchProductDto,
  ): Promise<PaginatedResponse<Product>> {
    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const {
      search,
      name,
      skuCode,
      skuName,
      barCodeNo,
      groupName,
      coatingId,
      subCategoryId,
      eyeType,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = searchDto;

    const where: Record<string, unknown> = { categoryId };

    if (search) {
      where[Op.or as unknown as string] = [
        { name: { [Op.like]: `%${search}%` } },
        { skuCode: { [Op.like]: `%${search}%` } },
        { skuName: { [Op.like]: `%${search}%` } },
        { barCodeNo: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { groupName: { [Op.like]: `%${search}%` } },
      ];
    }

    if (name) where.name = { [Op.like]: `%${name}%` };
    if (skuCode) where.skuCode = { [Op.like]: `%${skuCode}%` };
    if (skuName) where.skuName = { [Op.like]: `%${skuName}%` };
    if (barCodeNo) where.barCodeNo = { [Op.like]: `%${barCodeNo}%` };
    if (groupName) where.groupName = { [Op.like]: `%${groupName}%` };
    if (coatingId) where.coatingId = coatingId;
    if (subCategoryId) where.subCategoryId = subCategoryId;
    if (eyeType) where.eyeType = eyeType;
    if (typeof status === 'boolean') where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.productModel.findAndCountAll({
      where,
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
              required: false,
              where: { isPrimary: true, status: true },
              attributes: ['id', 'image', 'isPrimary'],
              separate: true,
              limit: 1,
            },
          ],
        },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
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

  async findOne(id: number): Promise<Product> {
    const product = await this.productModel.findByPk(id, {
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
              required: false,
              where: { isPrimary: true, status: true },
              attributes: ['id', 'image', 'isPrimary'],
              separate: true,
              limit: 1,
            },
          ],
        },
        { model: Admin, as: 'creator', attributes: ['id', 'email'] },
        { model: Admin, as: 'updater', attributes: ['id', 'email'] },
      ],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
    adminId: number,
  ): Promise<Product> {
    const product = await this.productModel.findByPk(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const {
      skuCode,
      barCodeNo,
      coatingId,
      categoryId,
      subCategoryId,
      price,
      priceChangeReason,
    } = updateProductDto;

    if (skuCode && skuCode !== product.skuCode) {
      const existingBySku = await this.productModel.findOne({
        where: { skuCode },
      });
      if (existingBySku) {
        throw new ConflictException('SKU Code already exists');
      }
    }

    if (barCodeNo && barCodeNo !== product.barCodeNo) {
      const existingByBarcode = await this.productModel.findOne({
        where: { barCodeNo },
      });
      if (existingByBarcode) {
        throw new ConflictException('Bar Code already exists');
      }
    }

    if (coatingId) {
      const coating = await this.coatingModel.findByPk(coatingId);
      if (!coating) {
        throw new BadRequestException('Coating not found');
      }
    }

    if (categoryId) {
      const category = await this.categoryModel.findByPk(categoryId);
      if (!category) {
        throw new BadRequestException('Category not found');
      }
    }

    if (subCategoryId) {
      const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
      if (!subCategory) {
        throw new BadRequestException('Sub-category not found');
      }
    }

    if (price !== undefined && price !== product.price) {
      const oldPrice = Number(product.price);
      const newPrice = Number(price);
      const priceDifference = newPrice - oldPrice;
      const percentageChange =
        oldPrice > 0 ? (priceDifference / oldPrice) * 100 : 0;

      await this.priceChangeLogModel.create({
        productId: id,
        oldPrice,
        newPrice,
        priceDifference,
        percentageChange: Number(percentageChange.toFixed(2)),
        changeReason: priceChangeReason || null,
        changedBy: adminId,
      } as PriceChangeLog);
    }

    const { priceChangeReason: _reason, ...updateData } = updateProductDto;

    await product.update({
      ...updateData,
      updatedBy: adminId,
    });

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const product = await this.productModel.findByPk(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await product.destroy();
  }

  async importFromExcel(
    file: Express.Multer.File,
    categoryId: number,
    adminId: number,
  ): Promise<{
    imported: number;
    skipped: number;
    errors: { row: number; message: string }[];
  }> {
    if (!file) {
      throw new BadRequestException('Excel file is required');
    }

    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(
      sheet,
      { defval: '' },
    );

    if (!rows.length) {
      throw new BadRequestException('Excel file is empty');
    }

    let imported = 0;
    let skipped = 0;
    const errors: { row: number; message: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const rowIndex = i + 2; // Excel row number (1-based + header)
      try {
        const row = rows[i];

        const itemName = String(row['Item Name'] ?? '').trim();
        const stockGroup = String(row['Stock Group'] ?? '').trim();
        const price = parseFloat(String(row['Price'] ?? '0'));
        const barCodeNo = String(row['Barcode no.'] ?? '').trim();
        const shortfall = parseInt(String(row['Shortfall'] ?? '0'), 10);
        const coatingColour = String(row['Coating Colour'] ?? '')
          .trim()
          .toUpperCase();
        const qty = parseInt(String(row['QTY'] ?? '0'), 10);

        if (!itemName) {
          errors.push({ row: rowIndex, message: 'Item Name is empty' });
          skipped++;
          continue;
        }

        if (!barCodeNo) {
          errors.push({ row: rowIndex, message: 'Barcode no. is empty' });
          skipped++;
          continue;
        }

        // Check if barcode already exists
        const existingProduct = await this.productModel.findOne({
          where: { barCodeNo },
        });
        if (existingProduct) {
          errors.push({
            row: rowIndex,
            message: `Barcode ${barCodeNo} already exists`,
          });
          skipped++;
          continue;
        }

        // Parse Item Name: RE S 0.00 C 0.00 ADD +1.00 or LE S -0.25 C -2.00 ADD +2.00 AXIS 45
        const parsed = this.parseItemName(itemName);
        if (!parsed) {
          errors.push({
            row: rowIndex,
            message: `Unable to parse Item Name: ${itemName}`,
          });
          skipped++;
          continue;
        }

        // Find or create coating by code
        let coating = await this.coatingModel.findOne({
          where: { code: coatingColour },
        });
        if (!coating && coatingColour) {
          coating = await this.coatingModel.create({
            name: coatingColour,
            code: coatingColour,
            createdBy: adminId,
            updatedBy: adminId,
          } as CoatingMaster);
        }

        // Extract subcategory name from Stock Group
        // e.g., "PROAXIS 12 - BLUECUT GREEN COATING" -> "BLUECUT GREEN"
        const subCategoryName = this.extractSubCategoryName(stockGroup);
        let subCategory: SubCategoryMaster | null = null;

        if (subCategoryName) {
          subCategory = await this.subCategoryModel.findOne({
            where: { name: subCategoryName, categoryId },
          });

          if (!subCategory) {
            const subCatCode = subCategoryName
              .replace(/\s+/g, '-')
              .toUpperCase();
            // Check if code already exists, append category id if so
            let finalCode = subCatCode;
            const existingCode = await this.subCategoryModel.findOne({
              where: { code: finalCode },
            });
            if (existingCode) {
              finalCode = `${subCatCode}-${categoryId}`;
            }

            subCategory = await this.subCategoryModel.create({
              name: subCategoryName,
              code: finalCode,
              categoryId,
              coatingId: coating ? coating.id : 0,
              stockGroup,
              createdBy: adminId,
              updatedBy: adminId,
            } as SubCategoryMaster);
          }
        }

        // Generate SKU code per row with eye type suffix (same logic as create: skuCode unique per eye option)
        const skuCode = `SKU-${barCodeNo}-${parsed.eyeType}`;
        const existingSku = await this.productModel.findOne({
          where: { skuCode },
        });
        if (existingSku) {
          errors.push({
            row: rowIndex,
            message: `SKU ${skuCode} already exists`,
          });
          skipped++;
          continue;
        }

        const skuName = this.generateSkuName(parsed, stockGroup);

        await this.productModel.create({
          name: itemName,
          skuCode,
          skuName,
          groupName: stockGroup,
          coatingId: coating ? coating.id : null,
          categoryId,
          subCategoryId: subCategory ? subCategory.id : null,
          barCodeNo,
          qty: isNaN(qty) ? 0 : qty,
          price: isNaN(price) ? 0 : price,
          eyeType: parsed.eyeType,
          sph: parsed.sph,
          cyl: parsed.cyl,
          add: parsed.add,
          axis: parsed.axis,
          importType: 'excel',
          shortfall: isNaN(shortfall) ? 0 : shortfall,
          createdBy: adminId,
          updatedBy: adminId,
        } as Product);

        imported++;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        errors.push({ row: rowIndex, message });
        skipped++;
      }
    }

    return { imported, skipped, errors };
  }

  private parseItemName(itemName: string): {
    eyeType: 'LE' | 'RE';
    sph: number | null;
    cyl: number | null;
    add: number | null;
    axis: number | null;
  } | null {
    const regex =
      /^(RE|LE)\s+S\s+([+-]?\d+\.?\d*)\s+C\s+([+-]?\d+\.?\d*)\s+ADD\s+([+-]?\d+\.?\d*)(?:\s+AXIS\s+(\d+))?/i;
    const match = itemName.match(regex);

    if (!match) {
      return null;
    }

    return {
      eyeType: match[1].toUpperCase() as 'LE' | 'RE',
      sph: parseFloat(match[2]),
      cyl: parseFloat(match[3]),
      add: parseFloat(match[4]),
      axis: match[5] ? parseInt(match[5], 10) : null,
    };
  }

  private extractSubCategoryName(stockGroup: string): string | null {
    if (!stockGroup) return null;

    // Split by " - " and take the part after it
    const parts = stockGroup.split(' - ');
    if (parts.length < 2) return null;

    let subCatPart = parts.slice(1).join(' - ').trim();

    // Remove trailing "COATING" if present
    if (subCatPart.toUpperCase().endsWith('COATING')) {
      subCatPart = subCatPart
        .substring(0, subCatPart.length - 'COATING'.length)
        .trim();
    }

    return subCatPart || null;
  }

  private generateSkuName(
    parsed: {
      eyeType: string;
      sph: number | null;
      cyl: number | null;
      add: number | null;
      axis: number | null;
    },
    stockGroup: string,
  ): string {
    let name = `${parsed.eyeType} SPH:${parsed.sph ?? 0} CYL:${parsed.cyl ?? 0} ADD:${parsed.add ?? 0}`;
    if (parsed.axis !== null) {
      name += ` AXIS:${parsed.axis}`;
    }
    if (stockGroup) {
      name += ` - ${stockGroup}`;
    }
    return name;
  }
}
