import axios, { AxiosInstance } from 'axios';
import { IQueryClient, QueryClientConfig } from './query-client.interface';
import { QueryRequest, Result } from '../../core/types/result';
import { RequestFactory } from './request-factory';
import { HttpErrorHandler } from './error-handler';
import { InterceptorManager } from './interceptor-manager';
import { ApiError } from '../../core/errors/api-errors';

export class AxiosQueryClient implements IQueryClient {
  private axiosInstance: AxiosInstance;

  // Expose method to update headers
  updateHeaders(headers: Record<string, string>): void {
    Object.assign(this.axiosInstance.defaults.headers.common, headers);
  }
  private requestFactory: RequestFactory;
  private errorHandler: HttpErrorHandler;
  private interceptorManager: InterceptorManager;
  private activeRequests: AbortController[] = [];

  // Declare interceptor methods
  readonly addRequestInterceptor: typeof InterceptorManager.prototype.addRequestInterceptor;
  readonly addResponseInterceptor: typeof InterceptorManager.prototype.addResponseInterceptor;
  readonly removeRequestInterceptor: typeof InterceptorManager.prototype.removeRequestInterceptor;
  readonly removeResponseInterceptor: typeof InterceptorManager.prototype.removeResponseInterceptor;

  constructor(config: QueryClientConfig) {
    this.axiosInstance = axios.create({
      baseURL: config.baseURL,
      timeout: config.defaultTimeout || 10000,
      headers: config.headers,
    });

    this.errorHandler = new HttpErrorHandler();
    this.requestFactory = new RequestFactory(this.axiosInstance);
    this.interceptorManager = new InterceptorManager(this.axiosInstance, this.errorHandler);

    // Bind interceptor methods in constructor
    this.addRequestInterceptor = this.interceptorManager.addRequestInterceptor.bind(this.interceptorManager);
    this.addResponseInterceptor = this.interceptorManager.addResponseInterceptor.bind(this.interceptorManager);
    this.removeRequestInterceptor = this.interceptorManager.removeRequestInterceptor.bind(this.interceptorManager);
    this.removeResponseInterceptor = this.interceptorManager.removeResponseInterceptor.bind(this.interceptorManager);
  }

  async execute<T>(request: QueryRequest): Promise<Result<T>> {
    const controller = new AbortController();
    this.activeRequests.push(controller);

    try {
      const data = await this.requestFactory.create<T>(
        {
          ...request,
          signal: request.signal || controller.signal,
        }
      );

      return {
        data,
        loading: false,
      };
    } catch (error) {
      let apiError: ApiError;
      
      if (error instanceof ApiError) {
        apiError = error;
      } else {
        apiError = this.errorHandler.handleError(error);
      }

      return {
        error: apiError,
        loading: false,
      };
    } finally {
      this.activeRequests = this.activeRequests.filter((ctrl) => ctrl !== controller);
    }
  }

  setTimeout(ms: number): void {
    this.axiosInstance.defaults.timeout = ms;
  }

  cancelAll(): void {
    this.activeRequests.forEach((controller) => {
      controller.abort();
    });
    this.activeRequests = [];
  }
}
