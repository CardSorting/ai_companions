import { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig, AxiosError } from 'axios';
import { HttpErrorHandler } from './error-handler';

// Extend axios config to include metadata
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  metadata?: {
    startTime: Date;
  };
}

export class InterceptorManager {
  constructor(
    private axiosInstance: AxiosInstance,
    private errorHandler: HttpErrorHandler
  ) {
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.setupRequestInterceptor();
    this.setupResponseInterceptor();
  }

  private setupRequestInterceptor(): void {
    this.axiosInstance.interceptors.request.use(
      (config: ExtendedAxiosRequestConfig) => {
        // Log request details
        console.log(`[Request] ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
          headers: config.headers,
          timestamp: new Date().toISOString()
        });

        // Add request start time for tracking duration
        config.metadata = { startTime: new Date() };
        return config;
      },
      (error: unknown) => {
        console.error('[Request Error]', error);
        return Promise.reject(this.errorHandler.handleError(error));
      }
    );
  }

  private setupResponseInterceptor(): void {
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse & { config: ExtendedAxiosRequestConfig }) => {
        const config = response.config;
        const startTime = (config.metadata as { startTime: Date })?.startTime;
        const duration = startTime ? new Date().getTime() - startTime.getTime() : 0;

        // Log response details
        console.log(`[Response] ${config.method?.toUpperCase()} ${config.url}`, {
          status: response.status,
          statusText: response.statusText,
          duration: `${duration}ms`,
          data: response.data,
          timestamp: new Date().toISOString()
        });

        return response;
      },
      (error: unknown) => {
        const axiosError = error as AxiosError;
        console.error('[Response Error]', {
          config: axiosError.config,
          message: axiosError.message,
          stack: axiosError.stack,
          timestamp: new Date().toISOString()
        });
        return Promise.reject(this.errorHandler.handleError(error));
      }
    );
  }

  // Method to add custom request interceptor
  addRequestInterceptor(
    onFulfilled?: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig>,
    onRejected?: (error: unknown) => Promise<unknown>
  ): number {
    return this.axiosInstance.interceptors.request.use(
      onFulfilled,
      onRejected ? 
        (error) => onRejected(this.errorHandler.handleError(error)) :
        (error) => Promise.reject(this.errorHandler.handleError(error))
    );
  }

  // Method to add custom response interceptor
  addResponseInterceptor(
    onFulfilled?: (response: AxiosResponse) => AxiosResponse | Promise<AxiosResponse>,
    onRejected?: (error: unknown) => Promise<unknown>
  ): number {
    return this.axiosInstance.interceptors.response.use(
      onFulfilled,
      onRejected ? 
        (error) => onRejected(this.errorHandler.handleError(error)) :
        (error) => Promise.reject(this.errorHandler.handleError(error))
    );
  }

  // Methods to remove interceptors
  removeRequestInterceptor(id: number): void {
    this.axiosInstance.interceptors.request.eject(id);
  }

  removeResponseInterceptor(id: number): void {
    this.axiosInstance.interceptors.response.eject(id);
  }
}
