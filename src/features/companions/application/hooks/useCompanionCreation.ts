import { useState, useCallback } from 'react';
import { Companion, CompanionFormData } from '../../types/companion.types';
import { companionService } from '../factories/companion-service.factory';
import { ApiError } from '../../core/errors/api-errors';

interface UseCompanionCreationResult {
  isLoading: boolean;
  error: ApiError | null;
  create: (data: CompanionFormData) => Promise<Companion>;
  reset: () => void;
}

export function useCompanionCreation(): UseCompanionCreationResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const create = useCallback(async (data: CompanionFormData): Promise<Companion> => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await companionService.createCompanion(data);

      if (result.error) {
        throw result.error;
      }

      if (!result.data) {
        throw new ApiError('UNKNOWN_ERROR', 'Failed to create companion: No data returned');
      }

      return result.data;
    } catch (err) {
      const apiError = err instanceof ApiError ? err : new ApiError('UNKNOWN_ERROR', 'Failed to create companion');
      setError(apiError);
      throw apiError;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    isLoading,
    error,
    create,
    reset
  };
}

// Optional: Create a hook for handling the form state
interface UseCompanionFormResult {
  formData: CompanionFormData;
  setFormData: (data: Partial<CompanionFormData>) => void;
  resetForm: () => void;
  isValid: boolean;
  errors: Record<keyof CompanionFormData, string | undefined>;
  validateForm: () => boolean;
}

const initialFormData: CompanionFormData = {
  name: '',
  personalityTraits: [],
  instructions: '',
  description: '',
  visibility: 'private'
};

export function useCompanionForm(): UseCompanionFormResult {
  const [formData, setFormDataState] = useState<CompanionFormData>(initialFormData);
  const [errors, setErrors] = useState<Record<keyof CompanionFormData, string | undefined>>({
    name: undefined,
    personalityTraits: undefined,
    instructions: undefined,
    description: undefined,
    visibility: undefined,
    imageUrl: undefined,
    imageUrlThumbnail: undefined
  });

  const validateForm = useCallback((): boolean => {
    const newErrors: Record<keyof CompanionFormData, string | undefined> = {
      name: undefined,
      personalityTraits: undefined,
      instructions: undefined,
      description: undefined,
      visibility: undefined,
      imageUrl: undefined,
      imageUrlThumbnail: undefined
    };

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    // Personality traits validation
    if (!formData.personalityTraits.length) {
      newErrors.personalityTraits = 'At least one personality trait is required';
    }

    // Instructions validation
    if (!formData.instructions.trim()) {
      newErrors.instructions = 'Instructions are required';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== undefined);
  }, [formData]);

  const setFormData = useCallback((data: Partial<CompanionFormData>) => {
    setFormDataState(prev => ({
      ...prev,
      ...data
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormDataState(initialFormData);
    setErrors({
      name: undefined,
      personalityTraits: undefined,
      instructions: undefined,
      description: undefined,
      visibility: undefined,
      imageUrl: undefined,
      imageUrlThumbnail: undefined
    });
  }, []);

  return {
    formData,
    setFormData,
    resetForm,
    isValid: !Object.values(errors).some(error => error !== undefined),
    errors,
    validateForm
  };
}
