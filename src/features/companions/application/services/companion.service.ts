import { 
  Companion,
  CompanionFormData,
  CreateCompanionRequest,
  UpdateCompanionRequest,
  CompanionValidationError,
  CompanionUpdateFields
} from '../../types/companion.types';
import { FilterState, CompanionQueryResult } from '../../types/filters';
import { ICompanionRepository } from '../../core/interfaces/companion-repository.interface';
import { ApiError, ErrorCode } from '../../core/errors/api-errors';
import { Result } from '../../core/types/result';

export class CompanionService {
  constructor(private repository: ICompanionRepository) {}

  private validateCompanion(data: CompanionFormData): CompanionValidationError[] {
    const errors: CompanionValidationError[] = [];

    if (!data.name?.trim()) {
      errors.push({ field: 'name', message: 'Name is required' });
    }

    if (!data.instructions?.trim()) {
      errors.push({ field: 'instructions', message: 'Instructions are required' });
    }

    if (!data.personalityTraits?.length) {
      errors.push({ 
        field: 'personalityTraits', 
        message: 'At least one personality trait is required' 
      });
    }

    return errors;
  }

  private transformToCreateRequest(data: CompanionFormData): CreateCompanionRequest {
    return {
      name: data.name.trim(),
      personalityTraits: data.personalityTraits.map(trait => trait.trim()),
      instructions: data.instructions.trim(),
      description: data.description?.trim(),
      visibility: data.visibility || 'private'
    };
  }

  private transformToUpdateRequest(id: string, data: Partial<CompanionFormData>): UpdateCompanionRequest {
    const updateFields: CompanionUpdateFields = {};

    if (data.name !== undefined) {
      updateFields.name = data.name.trim();
    }
    if (data.personalityTraits !== undefined) {
      updateFields.personalityTraits = data.personalityTraits.map(trait => trait.trim());
    }
    if (data.instructions !== undefined) {
      updateFields.instructions = data.instructions.trim();
    }
    if (data.description !== undefined) {
      updateFields.description = data.description.trim();
    }
    if (data.visibility !== undefined) {
      updateFields.visibility = data.visibility;
    }

    return {
      id,
      ...updateFields
    };
  }

  async createCompanion(data: CompanionFormData): Promise<Result<Companion>> {
    const validationErrors = this.validateCompanion(data);
    if (validationErrors.length > 0) {
      return {
        error: new ApiError(
          ErrorCode.BAD_REQUEST,
          'Validation failed',
          { validationErrors }
        ),
        loading: false
      };
    }

    const createRequest = this.transformToCreateRequest(data);
    return this.repository.createCompanion(createRequest);
  }

  async updateCompanion(id: string, data: Partial<CompanionFormData>): Promise<Result<Companion>> {
    // Only validate fields that are being updated
    const validationErrors = Object.keys(data).reduce((errors, key) => {
      const value = data[key as keyof CompanionFormData];
      if (value !== undefined) {
        const fieldErrors = this.validateCompanion({ 
          ...data, 
          [key]: value 
        } as CompanionFormData)
          .filter(error => error.field === key);
        errors.push(...fieldErrors);
      }
      return errors;
    }, [] as CompanionValidationError[]);

    if (validationErrors.length > 0) {
      return {
        error: new ApiError(
          ErrorCode.BAD_REQUEST,
          'Validation failed',
          { validationErrors }
        ),
        loading: false
      };
    }

    const updateRequest = this.transformToUpdateRequest(id, data);
    return this.repository.updateCompanion(id, updateRequest);
  }

  async getCompanion(id: string, signal?: AbortSignal): Promise<Result<Companion>> {
    return this.repository.fetchCompanionById(id, signal);
  }

  async listCompanions(filters: FilterState, signal?: AbortSignal): Promise<Result<CompanionQueryResult>> {
    return this.repository.fetchCompanions(filters, signal);
  }

  async deleteCompanion(id: string): Promise<Result<void>> {
    return this.repository.deleteCompanion(id);
  }
}
