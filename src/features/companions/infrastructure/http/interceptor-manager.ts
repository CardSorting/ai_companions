import { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { HttpErrorHandler } from './error-handler';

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
      (config: InternalAxiosRequestConfig) => {
        // Add any request preprocessing here
        // For example, adding auth headers, request timing, etc.
        return config;
      },
      (error: unknown) => {
        return Promise.reject(this.errorHandler.handleError(error));
      }
    );
  }

  private setupResponseInterceptor(): void {
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        // Add any response preprocessing here
        // For example, data transformation, response timing, etc.
        return response;
      },
      (error: unknown) => {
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
