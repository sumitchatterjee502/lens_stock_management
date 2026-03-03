import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  firstname: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  lastname: string;

  @IsNotEmpty()
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  @Matches(/^[0-9+\-\s()]*$/, { message: 'Invalid phone number format' })
  phone?: string;
}
