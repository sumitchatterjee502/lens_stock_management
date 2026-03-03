import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsOptional,
  IsArray,
  IsInt,
  IsBoolean,
} from 'class-validator';

export class CreateAdminDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'First name must be a string' })
  firstName?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Last name must be a string' })
  lastName?: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsNotEmpty({ message: 'Status is required' })
  @IsInt({ message: 'Status must be an integer' })
  isActive: number;

  // @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  // @IsString({ message: 'Password must be a string' })
  // @IsNotEmpty({ message: 'Password is required' })
  // @MinLength(6, { message: 'Password must be at least 6 characters' })
  // password: string;

  @IsOptional()
  @IsArray({ message: 'Role IDs must be an array' })
  @IsInt({ each: true, message: 'Each role ID must be an integer' })
  roleIds?: number[];
}
