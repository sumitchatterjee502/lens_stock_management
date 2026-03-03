import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';
import { HttpStatus } from '@nestjs/common';
import { ApiResponse, ErrorResponse } from '../interfaces/response';

export const RESPONSE_META = '__responseMeta';

/** Use this in services when you need a custom status code and message */
export interface ResponseMeta {
  message?: string;
  statusCode?: number;
}

export type ServiceResponse<T> = T & { [RESPONSE_META]?: ResponseMeta };

/** True when the handler already returned { error, message, statusCode, responseData } */
function isAlreadyApiResponse(
  value: unknown,
): value is ApiResponse<unknown> | ErrorResponse {
  return (
    value !== null &&
    typeof value === 'object' &&
    'error' in value &&
    'message' in value &&
    'statusCode' in value &&
    'responseData' in value &&
    typeof (value as Record<string, unknown>).error === 'boolean' &&
    typeof (value as Record<string, unknown>).message === 'string' &&
    typeof (value as Record<string, unknown>).statusCode === 'number'
  );
}

function hasResponseMeta<T>(value: unknown): value is ServiceResponse<T> {
  return (
    value !== null &&
    typeof value === 'object' &&
    RESPONSE_META in value &&
    (value as Record<string, unknown>)[RESPONSE_META] !== undefined
  );
}

function stripMeta<T>(value: ServiceResponse<T>): { data: T; meta: ResponseMeta } {
  const { [RESPONSE_META]: meta, ...data } = value as T & Record<string, unknown>;
  return { data: data as T, meta: meta ?? {} };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T> | ErrorResponse> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T> | ErrorResponse> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        const defaultMessage = 'Data fetched successfully';
        const defaultStatusCode = HttpStatus.OK;

        // Handler already returned full API shape (ApiResponse or ErrorResponse) → pass through (no double-wrap)
        if (isAlreadyApiResponse(data)) {
          response.status(data.statusCode);
          // Preserve error flag and all fields from service response
          return data as ApiResponse<T> | ErrorResponse;
        }

        if (hasResponseMeta(data)) {
          const { data: responseData, meta } = stripMeta(data);
          const statusCode = meta.statusCode ?? defaultStatusCode;
          const message = meta.message ?? defaultMessage;
          response.status(statusCode);
          return {
            error: false,
            message,
            statusCode,
            responseData: responseData as T,
          };
        }

        response.status(defaultStatusCode);
        return {
          error: false,
          message: defaultMessage,
          statusCode: defaultStatusCode,
          responseData: data as T,
        };
      }),
    );
  }
}
