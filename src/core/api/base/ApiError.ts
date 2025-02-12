export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static isBadRequest(error: unknown): error is ApiError {
    return error instanceof ApiError && error.statusCode === 400;
  }

  static isUnauthorized(error: unknown): error is ApiError {
    return error instanceof ApiError && error.statusCode === 401;
  }

  static isForbidden(error: unknown): error is ApiError {
    return error instanceof ApiError && error.statusCode === 403;
  }

  static isNotFound(error: unknown): error is ApiError {
    return error instanceof ApiError && error.statusCode === 404;
  }

  static isServerError(error: unknown): error is ApiError {
    return error instanceof ApiError && error.statusCode >= 500;
  }
}

export class BadRequestError extends ApiError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(400, message, details);
    this.name = 'BadRequestError';
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Unauthorized') {
    super(401, message);
    this.name = 'UnauthorizedError';
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = 'Forbidden') {
    super(403, message);
    this.name = 'ForbiddenError';
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Not Found') {
    super(404, message);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}
