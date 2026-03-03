import { registerAs } from '@nestjs/config';

export const adminJwtConfig = registerAs('adminJwt', () => ({
  secret: process.env.ADMIN_JWT_SECRET || 'admin-secret-key',
  expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '8h',
}));

export const userJwtConfig = registerAs('userJwt', () => ({
  secret: process.env.USER_JWT_SECRET || 'user-secret-key',
  expiresIn: process.env.USER_JWT_EXPIRES_IN || '24h',
}));
