import { AxiosInstance, AxiosRequestConfig } from 'axios';
import { QueryRequest } from '../../core/types/result';

export interface RequestOptions extends Omit<AxiosRequestConfig, 'url' | 'signal' | 'timeout' | 'method' | 'data' | 'params' | 'headers'> {}

export class RequestFactory {
  constructor(private axiosInstance: AxiosInstance) {}

  create<T>(request: QueryRequest, options: RequestOptions = {}): Promise<T> {
    const config: AxiosRequestConfig = {
      ...options,
      url: request.key,
      signal: request.signal,
      timeout: request.timeout,
      method: request.method || 'GET',
      data: request.data,
      params: request.params,
      headers: request.headers,
    };

    return this.axiosInstance.request<T>(config).then(response => response.data);
  }

  createGet<T>(request: QueryRequest, options: RequestOptions = {}): Promise<T> {
    return this.create<T>({ ...request, method: 'GET' }, options);
  }

  createPost<T>(request: QueryRequest, data: unknown, options: RequestOptions = {}): Promise<T> {
    return this.create<T>({ ...request, method: 'POST', data }, options);
  }

  createPut<T>(request: QueryRequest, data: unknown, options: RequestOptions = {}): Promise<T> {
    return this.create<T>({ ...request, method: 'PUT', data }, options);
  }

  createDelete<T>(request: QueryRequest, options: RequestOptions = {}): Promise<T> {
    return this.create<T>({ ...request, method: 'DELETE' }, options);
  }

  createPatch<T>(request: QueryRequest, data: unknown, options: RequestOptions = {}): Promise<T> {
    return this.create<T>({ ...request, method: 'PATCH', data }, options);
  }
}
