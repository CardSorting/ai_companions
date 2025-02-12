export interface ApiErrorResponse {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface ApplicationError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export enum ErrorCode {
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMITED = 'RATE_LIMITED',
  TIMEOUT = 'TIMEOUT',
  REQUEST_CANCELLED = 'REQUEST_CANCELLED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  REQUEST_FAILED = 'REQUEST_FAILED'
}

export class ApiError extends Error implements ApplicationError {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static fromErrorResponse(response: ApiErrorResponse): ApiError {
    return new ApiError(
      response.code || ErrorCode.UNKNOWN_ERROR,
      response.message,
      response.details
    );
  }

  static fromError(error: Error, code = ErrorCode.UNKNOWN_ERROR): ApiError {
    return new ApiError(code, error.message);
  }

  static unknown(message = 'An unexpected error occurred'): ApiError {
    return new ApiError(ErrorCode.UNKNOWN_ERROR, message);
  }
}
