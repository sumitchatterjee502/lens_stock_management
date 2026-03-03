import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsInt,
  IsDateString,
  IsEnum,
  Min,
} from 'class-validator';

export class QueryActivityLogDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Admin ID must be an integer' })
  adminId?: number;

  @IsOptional()
  @IsEnum(['CREATE', 'READ', 'UPDATE', 'DELETE'], {
    message: 'Action must be CREATE, READ, UPDATE, or DELETE',
  })
  action?: string;

  @IsOptional()
  @IsString({ message: 'Module must be a string' })
  module?: string;

  @IsOptional()
  @IsString({ message: 'Entity Type must be a string' })
  entityType?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt({ message: 'Entity ID must be an integer' })
  entityId?: number;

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
