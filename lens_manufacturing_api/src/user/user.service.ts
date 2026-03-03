import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { User, UserStatus } from '../models/user.model';
import { RegisterDto, UserLoginDto, UpdateProfileDto, ChangePasswordDto } from './dto';
import { hashPassword, comparePassword } from '../common/utils/hash.util';

export interface UserJwtPayload {
  sub: number;
  email: string;
  type: 'user';
}

export interface UserLoginResponse {
  accessToken: string;
  user: {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    phone: string | null;
    profile_image: string | null;
    status: number;
  };
}

export interface UserProfileResponse {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  phone: string | null;
  profile_image: string | null;
  status: number;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<UserLoginResponse> {
    const { firstname, lastname, email, password, phone } = registerDto;

    const existingUser = await this.userModel.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await hashPassword(password);

    const user = await this.userModel.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      phone: phone || null,
      status: UserStatus.ACTIVE,
    });

    const payload: UserJwtPayload = {
      sub: user.id,
      email: user.email,
      type: 'user',
    };

    const accessToken = this.jwtService.sign(payload as object, {
      secret: this.configService.get<string>('userJwt.secret') || 'user-secret',
      expiresIn: this.configService.get<string>('userJwt.expiresIn') || '7d',
    } as JwtSignOptions);

    return {
      accessToken,
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        profile_image: user.profile_image,
        status: user.status,
      },
    };
  }

  async login(loginDto: UserLoginDto): Promise<UserLoginResponse> {
    const { email, password } = loginDto;

    const user = await this.userModel.findOne({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new UnauthorizedException('Account is inactive');
    }

    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException('Account is blocked');
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: UserJwtPayload = {
      sub: user.id,
      email: user.email,
      type: 'user',
    };

    const accessToken = this.jwtService.sign(payload as object, {
      secret: this.configService.get<string>('userJwt.secret') || 'user-secret',
      expiresIn: this.configService.get<string>('userJwt.expiresIn') || '7d',
    } as JwtSignOptions);

    return {
      accessToken,
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        profile_image: user.profile_image,
        status: user.status,
      },
    };
  }

  async getProfile(userId: number): Promise<UserProfileResponse> {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'firstname', 'lastname', 'email', 'phone', 'profile_image', 'status', 'createdAt', 'updatedAt'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      profile_image: user.profile_image,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async updateProfile(userId: number, updateDto: UpdateProfileDto, file?: Express.Multer.File): Promise<UserProfileResponse> {
    const user = await this.userModel.findByPk(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (updateDto.firstname !== undefined) {
      user.firstname = updateDto.firstname;
    }
    if (updateDto.lastname !== undefined) {
      user.lastname = updateDto.lastname;
    }
    if (updateDto.phone !== undefined) {
      user.phone = updateDto.phone || null;
    }
    if (file) {
      user.profile_image = `uploads/users/${file.filename}`;
    }

    await user.save();

    return {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      profile_image: user.profile_image,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async changePassword(userId: number, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userModel.findByPk(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isCurrentPasswordValid = await comparePassword(
      changePasswordDto.currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    user.password = await hashPassword(changePasswordDto.newPassword);
    await user.save();

    return { message: 'Password changed successfully' };
  }

  async findById(userId: number): Promise<User | null> {
    return this.userModel.findByPk(userId);
  }
}
