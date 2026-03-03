import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { ActivityLogsService } from '../../admin/activity-logs/activity-logs.service';

interface AdminUser {
  id: number;
  email: string;
}

interface UserUser {
  id: number;
  email: string;
}

const METHOD_TO_ACTION: Record<string, string> = {
  GET: 'READ',
  POST: 'CREATE',
  PUT: 'UPDATE',
  PATCH: 'UPDATE',
  DELETE: 'DELETE',
};

// Only exclude paths that shouldn't be logged (like health checks)
const EXCLUDED_PATHS = [
  '/health',
  '/',
];

function getModuleFromPath(path: string): string {
  const parts = path.split('/').filter(Boolean);
  if (parts.length >= 2) {
    if (parts[0] === 'admin') {
      return parts[1].replace(/-/g, '');
    }
    if (parts[0] === 'user') {
      return parts[1] || 'user';
    }
  }
  return parts[0] || 'unknown';
}

function getEntityTypeFromPath(path: string): string {
  const module = getModuleFromPath(path);
  const moduleToEntity: Record<string, string> = {
    coatings: 'Coating',
    categories: 'Category',
    subcategories: 'SubCategory',
    products: 'Product',
    subcatimages: 'SubCatImage',
    admins: 'Admin',
    roles: 'Role',
    permissions: 'Permission',
    catalog: 'Catalog',
    home: 'Home',
  };
  return moduleToEntity[module] || module;
}

function getEntityIdFromPath(path: string): number | undefined {
  const match = path.match(/\/(\d+)(?:\/|$)/);
  return match ? parseInt(match[1], 10) : undefined;
}

function sanitizeRequestBody(body: Record<string, unknown>): Record<string, unknown> {
  if (!body) return body;
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'passwordHash', 'token', 'accessToken'];
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  }
  return sanitized;
}

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, originalUrl, body, ip, headers } = request;

    // Skip excluded paths (health checks, etc.)
    if (EXCLUDED_PATHS.some((path) => originalUrl.startsWith(path))) {
      return next.handle();
    }

    // Get user info - support both admin and user authentication
    const admin = request.user as AdminUser | undefined;
    const user = request.user as UserUser | undefined;
    
    // Determine if this is an admin or user route
    const isAdminRoute = originalUrl.startsWith('/admin');
    const isUserRoute = originalUrl.startsWith('/user');
    
    // Get user ID - admin routes use admin.id, user routes use user.id
    const userId = isAdminRoute ? admin?.id : (isUserRoute ? user?.id : undefined);
    const userType = isAdminRoute ? 'admin' : (isUserRoute ? 'user' : 'anonymous');

    const action = METHOD_TO_ACTION[method] || 'UNKNOWN';
    const module = getModuleFromPath(originalUrl);
    const entityType = getEntityTypeFromPath(originalUrl);
    const entityId = getEntityIdFromPath(originalUrl);
    const userAgent = headers['user-agent'] || '';

    return next.handle().pipe(
      tap({
        next: (responseData) => {
          const responseStatus = context.switchToHttp().getResponse().statusCode;

          // Log all requests including GET
          this.activityLogsService.create({
            adminId: isAdminRoute ? userId : undefined,
            userId: isUserRoute ? userId : undefined,
            userType,
            action,
            module,
            endpoint: originalUrl,
            method,
            requestBody: body ? JSON.stringify(sanitizeRequestBody(body)) : undefined,
            responseStatus,
            ipAddress: ip || (headers['x-forwarded-for'] as string) || '',
            userAgent: userAgent.substring(0, 500),
            entityId: entityId || (responseData as Record<string, number>)?.id,
            entityType,
            newValues: action === 'CREATE' || action === 'UPDATE'
              ? JSON.stringify(responseData)
              : undefined,
          }).catch((err) => {
            console.error('Failed to log activity:', err);
          });
        },
        error: (err) => {
          this.activityLogsService.create({
            adminId: isAdminRoute ? userId : undefined,
            userId: isUserRoute ? userId : undefined,
            userType,
            action,
            module,
            endpoint: originalUrl,
            method,
            requestBody: body ? JSON.stringify(sanitizeRequestBody(body)) : undefined,
            responseStatus: err.status || 500,
            ipAddress: ip || (headers['x-forwarded-for'] as string) || '',
            userAgent: userAgent.substring(0, 500),
            entityId,
            entityType,
          }).catch((logErr) => {
            console.error('Failed to log activity error:', logErr);
          });
        },
      }),
    );
  }
}
