import { IHttpClient, RequestConfig } from '../../interfaces/http/IHttpClient';
import { ApiError, BadRequestError, UnauthorizedError, NotFoundError } from './ApiError';
import { ApiResponse, ApiErrorResponse, createErrorResponse } from './ApiResponse';

export abstract class BaseApi {
  constructor(
    protected readonly httpClient: IHttpClient,
    protected readonly baseURL: string
  ) {}

  protected async get<T>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endpoint);
      return await this.httpClient.get<ApiResponse<T>>(url, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected async post<T>(
    endpoint: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endpoint);
      return await this.httpClient.post<ApiResponse<T>>(url, data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected async put<T>(
    endpoint: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endpoint);
      return await this.httpClient.put<ApiResponse<T>>(url, data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected async delete<T>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endpoint);
      return await this.httpClient.delete<ApiResponse<T>>(url, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private buildUrl(endpoint: string): string {
    return `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  }

  private handleError(error: unknown): never {
    if (error instanceof ApiError) {
      throw error;
    }

    if (this.isAxiosError(error)) {
      const response = error.response;
      if (!response) {
        throw new ApiError(500, 'Network Error');
      }

      const errorResponse = response.data as ApiErrorResponse;
      const message = errorResponse?.error?.message || response.statusText;
      const details = errorResponse?.error?.details;

      switch (response.status) {
        case 400:
          throw new BadRequestError(message, details);
        case 401:
          throw new UnauthorizedError(message);
        case 404:
          throw new NotFoundError(message);
        default:
          throw new ApiError(response.status, message, details);
      }
    }

    // Handle non-Axios errors
    if (error instanceof Error) {
      throw new ApiError(500, error.message);
    }

    throw new ApiError(500, 'Unknown error occurred');
  }

  private isAxiosError(error: unknown): error is {
    response?: {
      status: number;
      statusText: string;
      data: unknown;
    };
  } {
    return (
      typeof error === 'object' &&
      error !== null &&
      'response' in error
    );
  }
}
