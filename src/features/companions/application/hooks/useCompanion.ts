import { useState, useCallback, useEffect, useRef } from 'react';
import { Companion, CompanionFormData } from '../../types/companion.types';
import { companionService } from '../factories/companion-service.factory';
import { ApiError } from '../../core/errors/api-errors';

interface UseCompanionOptions {
  id: string;
  autoFetch?: boolean;
}

interface UseCompanionResult {
  companion: Companion | null;
  isLoading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
  update: (data: Partial<CompanionFormData>) => Promise<void>;
  remove: () => Promise<void>;
}

export function useCompanion({ 
  id, 
  autoFetch = true 
}: UseCompanionOptions): UseCompanionResult {
  const [companion, setCompanion] = useState<Companion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  // Refs for managing request state
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(false);

  const fetchCompanion = useCallback(async () => {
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

      const result = await companionService.getCompanion(
        id,
        abortController.signal
      );

      if (result.error) {
        throw result.error;
      }

      if (result.data && isMountedRef.current) {
        setCompanion(result.data);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setCompanion(null);
        setError(err instanceof ApiError ? err : new ApiError('UNKNOWN_ERROR', 'Failed to fetch companion'));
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
  }, [id]);

  const update = useCallback(async (data: Partial<CompanionFormData>) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await companionService.updateCompanion(id, data);

      if (result.error) {
        throw result.error;
      }

      if (result.data && isMountedRef.current) {
        setCompanion(result.data);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError('UNKNOWN_ERROR', 'Failed to update companion'));
      throw err;
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [id]);

  const remove = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await companionService.deleteCompanion(id);

      if (result.error) {
        throw result.error;
      }

      if (isMountedRef.current) {
        setCompanion(null);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError('UNKNOWN_ERROR', 'Failed to delete companion'));
      throw err;
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    isMountedRef.current = true;

    if (autoFetch) {
      fetchCompanion();
    }

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [fetchCompanion, autoFetch]);

  return {
    companion,
    isLoading,
    error,
    refetch: fetchCompanion,
    update,
    remove
  };
}
