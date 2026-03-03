import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  AuthService,
  LoginResponse,
  ErrorLoginResponse,
  ProfileResponse,
  ErrorProfileResponse,
} from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AdminJwtGuard } from './guards/jwt.guard';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Admin } from '../../models/admin.model';

@Controller('admin/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
  ): Promise<LoginResponse | ErrorLoginResponse> {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(AdminJwtGuard)
  async getProfile(
    @CurrentAdmin() admin: Admin,
  ): Promise<ProfileResponse | ErrorProfileResponse> {
    return this.authService.getProfile(admin.id);
  }
}
