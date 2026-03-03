import {
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';

export class CreateSubCatImageDto {
  @IsInt({ message: 'Sub Category ID must be an integer' })
  @IsNotEmpty({ message: 'Sub Category ID is required' })
  subCategoryId: number;

  @IsOptional()
  @IsBoolean({ message: 'Status must be a boolean' })
  status?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Is Primary must be a boolean' })
  isPrimary?: boolean;

  @IsOptional()
  @IsInt({ message: 'Sort Order must be an integer' })
  @Min(0, { message: 'Sort Order cannot be negative' })
  sortOrder?: number;
}
