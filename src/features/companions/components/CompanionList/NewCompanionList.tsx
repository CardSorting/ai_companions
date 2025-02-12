import { memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/UI/Button';
import { CompanionCard } from './CompanionCard';
import { FilterSidebar } from '../FilterSidebar/FilterSidebar';
import { SortControls } from '../SortControls/SortControls';
import { PaginationControls } from '../PaginationControls/PaginationControls';
import { ResetFilters } from '../ResetFilters/ResetFilters';
import { useFiltersContext } from '../../context/FiltersContext';
import { CompanionVisibility } from '../../types/companion.types';
import { useCompanions } from '../../application/hooks/useCompanions';
import { useCompanion } from '../../application/hooks/useCompanion';
import { ApiError } from '../../core/errors/api-errors';

export interface CompanionListProps {
  creatorId?: string;
  visibility?: CompanionVisibility;
}

export const NewCompanionList = memo(function NewCompanionList({ 
  creatorId, 
  visibility 
}: CompanionListProps) {
  const navigate = useNavigate();
  const {
    filters,
    toggleCategory,
    updateSort,
    updatePage
  } = useFiltersContext();

  // Use our new hooks
  const {
    companions,
    isLoading,
    error,
    pagination,
    refetch
  } = useCompanions({
    filters: {
      ...filters,
      ...(creatorId ? { creatorId } : {}),
      visibility: visibility ?? (creatorId ? undefined : 'public')
    }
  });

  // Create a companion instance for delete operations
  // We don't fetch initially since we'll set the ID when needed
  const { remove: deleteCompanion } = useCompanion({ 
    id: '', 
    autoFetch: false 
  });

  const handleEdit = (id: string) => {
    navigate(`/companions/${id}/edit`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCompanion();
      // Refresh the list after successful deletion
      refetch();
    } catch (err) {
      console.error('Error deleting companion:', err);
      // Error is handled by the hook and displayed in the UI
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-t-2 border-b-2 border-gray-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          {error instanceof ApiError ? error.message : 'An error occurred'}
        </div>
        <Button onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (companions.length === 0 && filters.categories.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No companions yet
        </h3>
        <p className="text-gray-500 mb-6">
          Create your first AI companion to get started
        </p>
        <Link to="/companions/new">
          <Button>Create Companion</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex">
      <FilterSidebar
        selectedCategories={filters.categories}
        onCategoryToggle={toggleCategory}
      />

      <div className="flex-1 pl-8">
        <div className="flex justify-between items-center mb-6">
          <ResetFilters />
          <SortControls
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            onSortChange={updateSort}
          />
        </div>

        {companions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No companions found matching the selected filters
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companions.map((companion) => (
                <CompanionCard
                  key={companion.id}
                  companion={companion}
                  onEdit={() => handleEdit(companion.id)}
                  onDelete={() => handleDelete(companion.id)}
                  isDeleting={false} // Handled by the Card component's own loading state
                />
              ))}
            </div>

            <PaginationControls
              pagination={pagination}
              onPageChange={updatePage}
            />
          </>
        )}
      </div>
    </div>
  );
});
