// Core exports
export { ApiError, ErrorCode } from './core/errors/api-errors';
export type { ApplicationError } from './core/errors/api-errors';
export type { ICompanionRepository } from './core/interfaces/companion-repository.interface';
export type { 
  Result,
  ApplicationError as ResultApplicationError,
  QueryRequest,
  QueryResponse,
  QueryState
} from './core/types/result';

// Type exports
export type {
  Companion,
  CompanionFormData,
  CreateCompanionRequest,
  UpdateCompanionRequest,
  CompanionValidationError,
  CompanionUpdateFields,
  CompanionVisibility
} from './types/companion.types';

export type {
  FilterState,
  CompanionQueryResult,
  PaginationState,
  SortField,
  SortOrder,
  CompanionCategory
} from './types/filters';

export { 
  COMPANION_CATEGORIES, 
  DEFAULT_FILTERS, 
  DEFAULT_PAGE_SIZE 
} from './types/filters';

// Component exports
export {
  CompanionList,
  CompanionCard,
  CompanionEditor,
  CompanionCreator,
  CompanionDetails,
  FilterSidebar,
  SortControls,
  PaginationControls,
  ResetFilters
} from './components';

// Hook exports
export { useCompanions } from './application/hooks/useCompanions';
export { useCompanion } from './application/hooks/useCompanion';
export { 
  useCompanionCreation, 
  useCompanionForm 
} from './application/hooks/useCompanionCreation';

// Service exports
export { CompanionService } from './application/services/companion.service';
export { companionService } from './application/factories/companion-service.factory';

// Factory exports
export { CompanionServiceFactory } from './application/factories/companion-service.factory';
export { CompanionClientFactory } from './infrastructure/factories/companion-client.factory';

// Infrastructure exports (for advanced use cases)
export type { IQueryClient } from './infrastructure/http/query-client.interface';
export type { QueryClientConfig } from './infrastructure/http/query-client.interface';
export { AxiosQueryClient } from './infrastructure/http/axios-query-client';
export { CompanionRepository } from './infrastructure/repositories/companion.repository';

// Re-export component prop types for convenience
export type { CompanionListProps } from './components';
