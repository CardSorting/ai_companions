import { AxiosQueryClient } from '../http/axios-query-client';
import { CompanionRepository } from '../repositories/companion.repository';
import { IQueryClient } from '../http/query-client.interface';
import { ICompanionRepository } from '../../core/interfaces/companion-repository.interface';
import { supabase } from '../../../../services/supabase';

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

  static async createDefault(): Promise<ICompanionRepository> {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Supabase configuration is missing');
      throw new Error('Supabase configuration is required');
    }

    // Get the current session
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token || supabaseAnonKey;

    const repository = this.createRepository({
      baseURL: `${supabaseUrl}/rest/v1`,
      defaultTimeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${accessToken}`,
        'Prefer': 'return=minimal'
      },
    });

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      const queryClient = (repository as CompanionRepository)['queryClient'];
      if (queryClient instanceof AxiosQueryClient) {
        const newToken = session?.access_token || supabaseAnonKey;
        queryClient.updateHeaders({
          'Authorization': `Bearer ${newToken}`
        });
      }
    });

    return repository;
  }
}

// Create and export the repository instance
let companionRepository: Promise<ICompanionRepository>;

// Initialize the repository
companionRepository = CompanionClientFactory.createDefault()
  .catch(error => {
    console.error('Failed to initialize companion repository:', error);
    throw error;
  });

// Export an async function to get the repository
export async function getCompanionRepository(): Promise<ICompanionRepository> {
  return await companionRepository;
}
