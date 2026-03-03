import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { User } from '../../models/user.model';
import { SearchUserDto } from './dto';

export interface UserListResponse {
  users: Partial<User>[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  async findAll(searchDto: SearchUserDto): Promise<UserListResponse> {
    const {
      search,
      email,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = searchDto;

    const where: Record<string, unknown> = {};

    if (search) {
      where[Op.or as unknown as string] = [
        { firstname: { [Op.like]: `%${search}%` } },
        { lastname: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    if (email) where.email = { [Op.like]: `%${email}%` };
    if (status !== undefined && status !== null) where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.userModel.findAndCountAll({
      where,
      attributes: [
        'id',
        'firstname',
        'lastname',
        'email',
        'phone',
        'profile_image',
        'status',
        'createdAt',
        'updatedAt',
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset,
    });

    return {
      users: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }
}
