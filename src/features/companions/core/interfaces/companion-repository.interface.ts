import { Companion, CreateCompanionRequest, UpdateCompanionRequest } from '../../types/companion.types';
import { FilterState, CompanionQueryResult } from '../../types/filters';
import { Result } from '../types/result';

export interface ICompanionRepository {
  /**
   * Fetches a paginated list of companions based on the provided filters
   */
  fetchCompanions(filters: FilterState, signal?: AbortSignal): Promise<Result<CompanionQueryResult>>;

  /**
   * Fetches a single companion by ID
   */
  fetchCompanionById(id: string, signal?: AbortSignal): Promise<Result<Companion>>;

  /**
   * Creates a new companion
   */
  createCompanion(data: CreateCompanionRequest): Promise<Result<Companion>>;

  /**
   * Updates an existing companion
   */
  updateCompanion(id: string, data: UpdateCompanionRequest): Promise<Result<Companion>>;

  /**
   * Deletes a companion
   */
  deleteCompanion(id: string): Promise<Result<void>>;
}

export const COMPANION_REPOSITORY_TOKEN = Symbol('ICompanionRepository');
