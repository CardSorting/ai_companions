import axios, { 
  AxiosInstance, 
  AxiosRequestConfig, 
  InternalAxiosRequestConfig,
  AxiosResponse
} from 'axios';
import { IHttpClient, RequestConfig } from '../../interfaces/http/IHttpClient';

export class AxiosHttpClient implements IHttpClient {
  private readonly axios: AxiosInstance;

  constructor(baseURL?: string, config?: AxiosRequestConfig) {
    this.axios = axios.create({
      baseURL,
      ...config,
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
    });

    // Add response interceptor for consistent error handling
    this.axios.interceptors.response.use(
      (response) => response.data,
      (error) => Promise.reject(error)
    );
  }

  async get<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.axios.get(url, this.transformConfig(config));
  }

  async post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return this.axios.post(url, data, this.transformConfig(config));
  }

  async put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return this.axios.put(url, data, this.transformConfig(config));
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.axios.delete(url, this.transformConfig(config));
  }

  private transformConfig(config?: RequestConfig): AxiosRequestConfig {
    if (!config) return {};

    return {
      headers: config.headers,
      params: config.params,
    };
  }

  // Method to add an authorization token
  setAuthToken(token: string | null): void {
    if (token) {
      this.axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.axios.defaults.headers.common['Authorization'];
    }
  }

  // Method to update base URL
  setBaseURL(baseURL: string): void {
    this.axios.defaults.baseURL = baseURL;
  }

  // Method to add request interceptor
  addRequestInterceptor(
    onFulfilled?: (
      config: InternalAxiosRequestConfig
    ) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig>,
    onRejected?: (error: any) => any
  ): void {
    this.axios.interceptors.request.use(onFulfilled, onRejected);
  }

  // Method to add response interceptor
  addResponseInterceptor(
    onFulfilled?: (response: AxiosResponse) => any,
    onRejected?: (error: any) => any
  ): void {
    this.axios.interceptors.response.use(onFulfilled, onRejected);
  }
}
