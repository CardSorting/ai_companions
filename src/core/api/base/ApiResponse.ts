export interface ApiResponseMeta {
  page?: number;
  per_page?: number;
  total?: number;
  total_pages?: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: ApiResponseMeta;
  message?: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginationParams {
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export type ApiResult<T> = Promise<ApiResponse<T>>;

export function createSuccessResponse<T>(
  data: T,
  meta?: ApiResponseMeta,
  message?: string
): ApiResponse<T> {
  return {
    data,
    ...(meta && { meta }),
    ...(message && { message }),
  };
}

export function createErrorResponse(
  code: string,
  message: string,
  details?: Record<string, unknown>
): ApiErrorResponse {
  return {
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
}
