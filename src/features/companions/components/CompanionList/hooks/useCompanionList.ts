import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Companion } from '../../../types/companion.types';
import { FilterState, PaginationState } from '../../../types/filters';
import { companionService } from '../../../services/companionService';

interface UseCompanionListOptions {
  filters: FilterState;
  creatorId?: string;
}

export function useCompanionList({ filters, creatorId }: UseCompanionListOptions) {
  const navigate = useNavigate();
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: filters.page,
    totalPages: 0,
    pageSize: filters.pageSize,
    totalItems: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteInProgress, setDeleteInProgress] = useState<string | null>(null);
  
  // Refs for managing request state
  const activeRequestRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(false);

  const fetchCompanions = useCallback(async () => {
    // Skip if a request is already in progress
    if (isLoading) {
      return;
    }

    // Cancel any in-flight request
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }

    // Create new abort controller for this request
    const abortController = new AbortController();
    activeRequestRef.current = abortController;

    try {
      setIsLoading(true);
      setError(null);
      const result = await companionService.listCompanions({
        ...filters,
        creatorId
      }, abortController.signal);
      
      // Only update state if the component is still mounted
      if (isMountedRef.current) {
        setCompanions(result.companions);
        setPagination(result.pagination);
      }
    } catch (err) {
      // Ignore aborted request errors
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      
      if (isMountedRef.current) {
        setCompanions([]);
        setError('Failed to load companions');
        console.error('Error fetching companions:', err);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      // Clear the active request ref if this is still the active request
      if (activeRequestRef.current === abortController) {
        activeRequestRef.current = null;
      }
    }
  }, [filters, creatorId, isLoading]);

  const handleEdit = useCallback((id: string) => {
    navigate(`/companions/${id}/edit`);
  }, [navigate]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      setDeleteInProgress(id);
      await companionService.deleteCompanion(id);
      setCompanions(prev => prev.filter(companion => companion.id !== id));
    } catch (err) {
      setError('Failed to delete companion');
      console.error('Error deleting companion:', err);
    } finally {
      setDeleteInProgress(null);
    }
  }, []);

  useEffect(() => {
    // Set mounted flag
    isMountedRef.current = true;

    const timeoutId = setTimeout(() => {
      if (isMountedRef.current) {
        fetchCompanions();
      }
    }, 300); // Debounce API requests by 300ms

    return () => {
      // Clear mounted flag
      isMountedRef.current = false;
      // Clear timeout
      clearTimeout(timeoutId);
      // Cancel any in-flight request
      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
        activeRequestRef.current = null;
      }
    };
  }, [fetchCompanions]);

  return {
    companions,
    pagination,
    isLoading,
    error,
    deleteInProgress,
    handleEdit,
    handleDelete
  };
}
