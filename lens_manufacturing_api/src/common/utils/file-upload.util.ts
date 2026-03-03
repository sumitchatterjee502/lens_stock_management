import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { BadRequestException } from '@nestjs/common';

export const UPLOAD_DIR = 'uploads';

export const ALLOWED_IMAGE_TYPES = /\/(jpg|jpeg|png|gif|webp)$/;
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function getUploadPath(subDir?: string): string {
  return subDir ? join(process.cwd(), UPLOAD_DIR, subDir) : join(process.cwd(), UPLOAD_DIR);
}

export function ensureUploadDirectory(subDir?: string): string {
  const fullPath = getUploadPath(subDir);

  if (!existsSync(fullPath)) {
    mkdirSync(fullPath, { recursive: true });
  }

  return fullPath;
}

export function generateFilename(
  originalname: string,
  prefix = 'file',
): string {
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = extname(originalname);
  return `${prefix}-${uniqueSuffix}${ext}`;
}

const ALLOWED_IMAGE_EXT = /\.(jpg|jpeg|png|gif|webp)$/i;

export function imageFileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
): void {
  const validMime = file.mimetype && file.mimetype.match(ALLOWED_IMAGE_TYPES);
  const validExt = file.originalname && ALLOWED_IMAGE_EXT.test(file.originalname);
  if (!validMime && !validExt) {
    return callback(
      new BadRequestException('Only image files (jpg, jpeg, png, gif, webp) are allowed'),
      false,
    );
  }
  callback(null, true);
}

export function createImageStorage(subDir: string, prefix: string) {
  const destPath = ensureUploadDirectory(subDir);

  return diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, destPath);
    },
    filename: (_req, file, callback) => {
      callback(null, generateFilename(file.originalname, prefix));
    },
  });
}

export const multerImageOptions = (subDir: string, prefix: string) => ({
  storage: createImageStorage(subDir, prefix),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});
