import { ICompanionRepository } from '../../core/interfaces/companion-repository.interface';
import { Companion, CreateCompanionRequest, UpdateCompanionRequest } from '../../types/companion.types';
import { FilterState, CompanionQueryResult } from '../../types/filters';
import { Result } from '../../core/types/result';
import { IQueryClient } from '../http/query-client.interface';
import { transformKeysToSnakeCase, transformKeysToCamelCase } from '../../utils/transformers';

export class CompanionRepository implements ICompanionRepository {
  constructor(private queryClient: IQueryClient) {}

  async fetchCompanions(filters: FilterState, signal?: AbortSignal): Promise<Result<CompanionQueryResult>> {
    const params = new URLSearchParams();
    
    if (filters.categories?.length) {
      params.append('categories', filters.categories.join(','));
    }
    if (filters.sortBy) {
      params.append('sort_by', filters.sortBy);
    }
    if (filters.sortOrder) {
      params.append('sort_order', filters.sortOrder);
    }
    if (filters.page) {
      params.append('page', filters.page.toString());
    }
    if (filters.pageSize) {
      params.append('page_size', filters.pageSize.toString());
    }
    if (filters.creatorId) {
      params.append('creator_id', filters.creatorId);
    }
    if (filters.visibility) {
      params.append('visibility', filters.visibility);
    }

    const result = await this.queryClient.execute<CompanionQueryResult>({
      key: `/companions?${params.toString()}`,
      signal,
    });

    if (result.data) {
      return {
        data: {
          companions: result.data.companions.map(companion => 
            transformKeysToCamelCase(companion) as Companion
          ),
          pagination: result.data.pagination
        },
        loading: false
      };
    }

    return result;
  }

  async fetchCompanionById(id: string, signal?: AbortSignal): Promise<Result<Companion>> {
    const result = await this.queryClient.execute<Companion>({
      key: `/companions/${id}`,
      signal,
    });

    if (result.data) {
      return {
        data: transformKeysToCamelCase(result.data) as Companion,
        loading: false
      };
    }

    return result;
  }

  async createCompanion(data: CreateCompanionRequest): Promise<Result<Companion>> {
    const result = await this.queryClient.execute<Companion>({
      key: '/companions',
      method: 'POST',
      data: transformKeysToSnakeCase(data),
    });

    if (result.data) {
      return {
        data: transformKeysToCamelCase(result.data) as Companion,
        loading: false
      };
    }

    return result;
  }

  async updateCompanion(id: string, data: UpdateCompanionRequest): Promise<Result<Companion>> {
    const result = await this.queryClient.execute<Companion>({
      key: `/companions/${id}`,
      method: 'PUT',
      data: transformKeysToSnakeCase(data),
    });

    if (result.data) {
      return {
        data: transformKeysToCamelCase(result.data) as Companion,
        loading: false
      };
    }

    return result;
  }

  async deleteCompanion(id: string): Promise<Result<void>> {
    return this.queryClient.execute<void>({
      key: `/companions/${id}`,
      method: 'DELETE',
    });
  }
}
