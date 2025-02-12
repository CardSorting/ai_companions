import { AxiosError } from 'axios';
import { ApiError, ApiErrorResponse, ErrorCode } from '../../core/errors/api-errors';

export class HttpErrorHandler {
  handleError(error: unknown): ApiError {
    if (this.isAxiosError(error)) {
      return this.handleAxiosError(error);
    }

    if (error instanceof Error) {
      return ApiError.fromError(error);
    }

    return ApiError.unknown(String(error));
  }

  private isAxiosError(error: unknown): error is AxiosError<ApiErrorResponse> {
    return error instanceof Error && 'isAxiosError' in error;
  }

  private handleAxiosError(error: AxiosError<ApiErrorResponse>): ApiError {
    if (error.code === 'ECONNABORTED') {
      return new ApiError(ErrorCode.TIMEOUT, 'Request timed out');
    }

    const status = error.response?.status;
    const apiError = error.response?.data;
    const errorMessage = apiError?.message || error.message || 'An unexpected error occurred';

    switch (status) {
      case 400:
        return new ApiError(ErrorCode.BAD_REQUEST, errorMessage);
      case 401:
        return new ApiError(ErrorCode.UNAUTHORIZED, 'Authentication required');
      case 403:
        return new ApiError(ErrorCode.FORBIDDEN, 'Access denied');
      case 404:
        return new ApiError(ErrorCode.NOT_FOUND, 'Resource not found');
      case 429:
        return new ApiError(ErrorCode.RATE_LIMITED, 'Too many requests');
      default:
        return new ApiError(
          ErrorCode.UNKNOWN_ERROR,
          'An unexpected error occurred',
          { originalError: errorMessage }
        );
    }
  }
}
