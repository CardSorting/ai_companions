import { QueryRequest, QueryResponse, Result } from '../../core/types/result';

export interface IQueryClient {
  /**
   * Executes a query request and returns a typed result
   */
  execute<T>(request: QueryRequest): Promise<Result<T>>;

  /**
   * Sets the default timeout for requests in milliseconds
   */
  setTimeout(ms: number): void;

  /**
   * Cancels all pending requests
   */
  cancelAll(): void;
}

export interface QueryClientConfig {
  baseURL: string;
  defaultTimeout?: number;
  headers?: Record<string, string>;
}

export const QUERY_CLIENT_TOKEN = Symbol('IQueryClient');
