import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class QueryPriceChangeLogDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Product ID must be an integer' })
  productId?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Changed By must be an integer' })
  changedBy?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Start Date must be a valid date string' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End Date must be a valid date string' })
  endDate?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  limit?: number;
}
