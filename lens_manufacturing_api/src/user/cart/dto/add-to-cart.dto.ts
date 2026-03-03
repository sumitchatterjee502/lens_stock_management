import {
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class EyePrescriptionDto {
  @IsNumber({}, { message: 'SPH must be a number' })
  @IsNotEmpty({ message: 'SPH is required' })
  sph: number;

  @IsNumber({}, { message: 'CYL must be a number' })
  @IsNotEmpty({ message: 'CYL is required' })
  cyl: number;

  @IsNumber({}, { message: 'ADD must be a number' })
  @IsOptional()
  add?: number;

  @IsNumber({}, { message: 'AXIS must be a number' })
  @IsOptional()
  axis?: number;
}

export class AddToCartDto {
  @IsInt({ message: 'Sub Category ID must be an integer' })
  @IsNotEmpty({ message: 'Sub Category ID is required' })
  subCategoryId: number;

  @ValidateNested()
  @Type(() => EyePrescriptionDto)
  @IsNotEmpty({ message: 'Right eye prescription is required' })
  rightEye: EyePrescriptionDto;

  @ValidateNested()
  @Type(() => EyePrescriptionDto)
  @IsNotEmpty({ message: 'Left eye prescription is required' })
  leftEye: EyePrescriptionDto;

  @IsInt({ message: 'Quantity must be an integer' })
  @Min(1, { message: 'Quantity must be at least 1' })
  @IsNotEmpty({ message: 'Quantity is required' })
  qty: number;
}
