import { IsOptional, IsString, IsInt, IsNumber, IsEnum, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class SearchProductDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  categoryId?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  subCategoryId?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  coatingId?: number;

  @IsOptional()
  @IsEnum(['LE', 'RE', 'BOTH'])
  eyeType?: 'LE' | 'RE' | 'BOTH';

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sph?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  cyl?: number;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string = 'name';

  @IsOptional()
  @Transform(({ value }) => value?.toUpperCase())
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';
}
