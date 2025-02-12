import { AxiosQueryClient } from '../http/axios-query-client';
import { CompanionRepository } from '../repositories/companion.repository';
import { IQueryClient } from '../http/query-client.interface';
import { ICompanionRepository } from '../../core/interfaces/companion-repository.interface';

export interface CompanionClientConfig {
  baseURL: string;
  defaultTimeout?: number;
  headers?: Record<string, string>;
}

export class CompanionClientFactory {
  static createQueryClient(config: CompanionClientConfig): IQueryClient {
    return new AxiosQueryClient({
      baseURL: config.baseURL,
      defaultTimeout: config.defaultTimeout,
      headers: config.headers,
    });
  }

  static createRepository(config: CompanionClientConfig): ICompanionRepository {
    const queryClient = this.createQueryClient(config);
    return new CompanionRepository(queryClient);
  }

  static createDefault(): ICompanionRepository {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    return this.createRepository({
      baseURL: `${baseURL}/api/v1`,
      defaultTimeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}

// Export a singleton instance using default configuration
export const companionRepository = CompanionClientFactory.createDefault();
