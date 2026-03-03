import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserService, UserLoginResponse, UserProfileResponse } from './user.service';
import { HomeService, HomeResponseData } from './home/home.service';
import { CatalogService, ProductsByCategoryResponse } from './catalog/catalog.service';
import { RegisterDto, UserLoginDto, UpdateProfileDto, ChangePasswordDto } from './dto';
import { GetProductsByCategoryDto } from './catalog/dto';
import { UserJwtGuard } from './guards/user-jwt.guard';
import { multerImageOptions } from '../common/utils/file-upload.util';
import { HttpStatus } from '@nestjs/common';
import { ApiResponse } from '../common/interfaces/response';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly homeService: HomeService,
    private readonly catalogService: CatalogService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<UserLoginResponse> {
    return this.userService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: UserLoginDto): Promise<UserLoginResponse> {
    return this.userService.login(loginDto);
  }

  @Get('home')
  async getHome(): Promise<ApiResponse<HomeResponseData>> {
    const responseData = await this.homeService.getHomeData();
    return {
      error: false,
      message: 'Data fetched successfully',
      statusCode: HttpStatus.OK,
      responseData,
    };
  }

  @Post('products')
  async getProductsByCategory(
    @Body() dto: GetProductsByCategoryDto,
  ): Promise<ApiResponse<ProductsByCategoryResponse>> {
    const responseData = await this.catalogService.getProductsByCategory(dto);
    return {
      error: false,
      message: 'Product list fetched successfully',
      statusCode: HttpStatus.OK,
      responseData,
    };
  }

  @UseGuards(UserJwtGuard)
  @Get('profile')
  async getProfile(@Request() req: any): Promise<UserProfileResponse> {
    return this.userService.getProfile(req.user.id);
  }

  @UseGuards(UserJwtGuard)
  @Put('profile')
  @UseInterceptors(
    FileInterceptor('profile_image', multerImageOptions('users', 'user-profile')),
  )
  async updateProfile(
    @Request() req: any,
    @Body() updateDto: UpdateProfileDto,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<UserProfileResponse> {
    return this.userService.updateProfile(req.user.id, updateDto, file);
  }

  @UseGuards(UserJwtGuard)
  @Post('change-password')
  async changePassword(
    @Request() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    return this.userService.changePassword(req.user.id, changePasswordDto);
  }
}
