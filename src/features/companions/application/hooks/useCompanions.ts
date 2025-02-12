import { useState, useCallback, useEffect, useRef } from 'react';
import { Companion } from '../../types/companion.types';
import { FilterState, PaginationState } from '../../types/filters';
import { getCompanionService } from '../factories/companion-service.factory';
import { ApiError } from '../../core/errors/api-errors';
import { debounce } from '../../utils/debounce';
import { CompanionService } from '../services/companion.service';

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

  // Track last successful response to prevent infinite loops
  const lastResponseRef = useRef<string | null>(null);

  // Track service instance
  const serviceRef = useRef<CompanionService | null>(null);

  const fetchCompanions = useCallback(async () => {
    // Initialize service if needed
    if (!serviceRef.current) {
      try {
        serviceRef.current = await getCompanionService();
      } catch (err) {
        console.error('[useCompanions] Failed to initialize service:', err);
        setError(new ApiError('SERVICE_INIT_ERROR', 'Failed to initialize companion service'));
        return;
      }
    }

    // Generate a cache key from the filters
    const cacheKey = JSON.stringify(filters);

    // If this exact request was just made successfully, skip it
    if (lastResponseRef.current === cacheKey) {
      console.log('[useCompanions] Skipping duplicate request:', cacheKey);
      return;
    }

    // Cancel any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    const currentAbortController = new AbortController();
    abortControllerRef.current = currentAbortController;

    try {
      setIsLoading(true);
      setError(null);

      console.log('[useCompanions] Fetching companions with filters:', filters);
      const result = await serviceRef.current.listCompanions(
        filters,
        currentAbortController.signal
      );

      if (result.error) {
        console.error('[useCompanions] Error fetching companions:', result.error);
        throw result.error;
      }

      if (result.data && isMountedRef.current) {
        console.log('[useCompanions] Successfully fetched companions:', result.data);
        setCompanions(result.data.companions);
        setPagination(result.data.pagination);
        // Update last successful response
        lastResponseRef.current = cacheKey;
      }
    } catch (err) {
      if (isMountedRef.current) {
        console.error('[useCompanions] Error in fetch:', err);
        setCompanions([]);
        if (err instanceof ApiError) {
          setError(err);
        } else if (err instanceof Error && err.name === 'AbortError') {
          // Ignore abort errors
          return;
        } else {
          setError(new ApiError('UNKNOWN_ERROR', 'Failed to fetch companions'));
        }
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      // Clear the abort controller ref if this is still the active request
      if (abortControllerRef.current === currentAbortController) {
        abortControllerRef.current = null;
      }
    }
  }, [filters]);

  // Debounce filter changes
  const debouncedFetch = useCallback(
    debounce(() => {
      if (autoFetch) {
        fetchCompanions();
      }
    }, 300),
    [fetchCompanions, autoFetch]
  );

  useEffect(() => {
    isMountedRef.current = true;
    // Reset last response when filters change
    lastResponseRef.current = null;
    debouncedFetch();

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [debouncedFetch]);

  return {
    companions,
    pagination,
    isLoading,
    error,
    refetch: fetchCompanions
  };
}
