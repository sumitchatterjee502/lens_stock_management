import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsInt,
  IsNumber,
  IsEnum,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Name must be a string' })
  @MaxLength(255, { message: 'Name cannot exceed 255 characters' })
  name?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'SKU Code must be a string' })
  @MaxLength(100, { message: 'SKU Code cannot exceed 100 characters' })
  skuCode?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'SKU Name must be a string' })
  @MaxLength(255, { message: 'SKU Name cannot exceed 255 characters' })
  skuName?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'Details must be a string' })
  details?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Group Name must be a string' })
  @MaxLength(100, { message: 'Group Name cannot exceed 100 characters' })
  groupName?: string;

  @IsOptional()
  @IsInt({ message: 'Coating ID must be an integer' })
  coatingId?: number;

  @IsOptional()
  @IsInt({ message: 'Category ID must be an integer' })
  categoryId?: number;

  @IsOptional()
  @IsInt({ message: 'Sub Category ID must be an integer' })
  subCategoryId?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Bar Code No must be a string' })
  @MaxLength(100, { message: 'Bar Code No cannot exceed 100 characters' })
  barCodeNo?: string;

  @IsOptional()
  @IsInt({ message: 'Quantity must be an integer' })
  @Min(0, { message: 'Quantity cannot be negative' })
  qty?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Price must be a number' })
  @Min(0, { message: 'Price cannot be negative' })
  price?: number;

  @IsOptional()
  @IsString({ message: 'Price Change Reason must be a string' })
  @MaxLength(500, { message: 'Price Change Reason cannot exceed 500 characters' })
  priceChangeReason?: string;

  @IsOptional()
  @IsEnum(['LE', 'RE', 'BOTH'], { message: 'Eye Type must be LE, RE, or BOTH' })
  eyeType?: 'LE' | 'RE' | 'BOTH';

  @IsOptional()
  @IsNumber({}, { message: 'SPH must be a number' })
  sph?: number;

  @IsOptional()
  @IsNumber({}, { message: 'CYL must be a number' })
  cyl?: number;

  @IsOptional()
  @IsNumber({}, { message: 'ADD must be a number' })
  add?: number;

  @IsOptional()
  @IsInt({ message: 'Axis must be an integer' })
  axis?: number;

  @IsOptional()
  @IsInt({ message: 'Shortfall must be an integer' })
  shortfall?: number;

  @IsOptional()
  @IsBoolean({ message: 'Status must be a boolean' })
  status?: boolean;

  @IsOptional()
  @IsEnum(['manual', 'excel'], { message: 'Import Type must be manual or excel' })
  importType?: 'manual' | 'excel';
}
