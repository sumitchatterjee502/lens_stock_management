export interface ApiResponse<T> {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: T;
}

export interface ErrorResponse {
  error: boolean;
  message: string;
  statusCode: number;
  responseData: null;
}