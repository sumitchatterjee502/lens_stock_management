import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
  MaxLength,
  IsUrl,
  IsInt,
} from 'class-validator';

export class CreateCategoryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'Code must be a string' })
  @IsNotEmpty({ message: 'Code is required' })
  @MaxLength(50, { message: 'Code cannot exceed 50 characters' })
  code: string;

  @IsOptional()
  @IsNotEmpty({ message: 'Status is required' })
  @IsInt({ message: 'Status must be an integer' })
  status: number;

  @IsOptional()
 // @IsUrl({}, { each: true, message: 'Each image must be a valid URL' })
  images?: string[] = [];
}
