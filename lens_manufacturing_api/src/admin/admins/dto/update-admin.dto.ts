import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsBoolean,
  IsArray,
  IsInt,
  IsNotEmpty,
} from 'class-validator';

export class UpdateAdminDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Password must be a string' })
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password?: string;

  @IsOptional()
  @IsBoolean({ message: 'isActive must be a boolean' })
  isActive?: boolean;

  @IsOptional()
  @IsNotEmpty({ message: 'roleIds is required' })
  @IsInt({ each: true, message: 'Each roleId must be an integer' })
  roleIds: number[];

  @IsOptional()
  @IsArray({ message: 'permissionIds must be an array' })
  @IsInt({ each: true, message: 'Each permissionId must be an integer' })
  permissionIds?: number[];

  @IsOptional()
  @IsNotEmpty({ message: 'firstName is required' })
  @IsString({ message: 'firstName must be a string' })
  firstName?: string;

  @IsOptional()
  @IsNotEmpty({ message: 'lastName is required' })
  @IsString({ message: 'lastName must be a string' })
  lastName?: string;
}
