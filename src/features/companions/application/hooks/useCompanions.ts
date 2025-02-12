import { useState, useCallback, useEffect, useRef } from 'react';
import { Companion } from '../../types/companion.types';
import { FilterState, PaginationState } from '../../types/filters';
import { companionService } from '../factories/companion-service.factory';
import { ApiError } from '../../core/errors/api-errors';

interface UseCompanionsOptions {
  filters: FilterState;
  autoFetch?: boolean;
}

interface UseCompanionsResult {
  companions: Companion[];
  pagination: PaginationState;
  isLoading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
}

export function useCompanions({ 
  filters, 
  autoFetch = true 
}: UseCompanionsOptions): UseCompanionsResult {
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: filters.page || 1,
    totalPages: 0,
    pageSize: filters.pageSize || 10,
    totalItems: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  // Refs for managing request state
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(false);

  const fetchCompanions = useCallback(async () => {
    // Cancel any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setIsLoading(true);
      setError(null);

      const result = await companionService.listCompanions(
        filters,
        abortController.signal
      );

      if (result.error) {
        throw result.error;
      }

      if (result.data && isMountedRef.current) {
        setCompanions(result.data.companions);
        setPagination(result.data.pagination);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setCompanions([]);
        setError(err instanceof ApiError ? err : new ApiError('UNKNOWN_ERROR', 'Failed to fetch companions'));
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      // Clear the abort controller ref if this is still the active request
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
      }
    }
  }, [filters]);

  useEffect(() => {
    isMountedRef.current = true;

    if (autoFetch) {
      fetchCompanions();
    }

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [fetchCompanions, autoFetch]);

  return {
    companions,
    pagination,
    isLoading,
    error,
    refetch: fetchCompanions
  };
}
