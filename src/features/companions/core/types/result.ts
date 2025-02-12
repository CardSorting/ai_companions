export interface Result<T> {
  data?: T;
  error?: ApplicationError;
  loading: boolean;
}

export interface ApplicationError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface QueryState {
  loading: boolean;
  error?: ApplicationError;
  timestamp: number;
}

export type QueryKey = string;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface QueryRequest {
  key: QueryKey;
  signal?: AbortSignal;
  timeout?: number;
  method?: HttpMethod;
  data?: unknown;
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

export interface QueryResponse<T> {
  data: T;
  metadata?: Record<string, unknown>;
}
