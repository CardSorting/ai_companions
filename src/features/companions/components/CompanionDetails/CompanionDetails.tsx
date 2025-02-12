import { useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/UI/Button';
import { useCompanion } from '../../application/hooks/useCompanion';
import { ApiError } from '../../core/errors/api-errors';

interface CompanionDetailsProps {
  id: string;
  onDeleted?: () => void;
}

export function CompanionDetails({ id, onDeleted }: CompanionDetailsProps) {
  const navigate = useNavigate();
  const { 
    companion, 
    isLoading, 
    error,
    remove 
  } = useCompanion({ id });

  const handleEdit = () => {
    navigate(`/companions/${id}/edit`);
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this companion?')) {
      return;
    }

    try {
      await remove();
      onDeleted?.();
      navigate('/companions');
    } catch (err) {
      // Error is handled by the hook and displayed in the UI
      console.error('Error deleting companion:', err);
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
        <Button onClick={() => navigate('/companions')}>
          Back to Companions
        </Button>
      </div>
    );
  }

  if (!companion) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          Companion not found
        </div>
        <Button onClick={() => navigate('/companions')}>
          Back to Companions
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex justify-between items-start mb-6">
        <h1 className="text-2xl font-bold">{companion.name}</h1>
        <div className="flex space-x-4">
          <Button
            variant="secondary"
            onClick={handleEdit}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Personality Traits */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Personality Traits</h2>
        <div className="flex flex-wrap gap-2">
          {companion.personalityTraits.map((trait, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-gray-100 rounded-full text-sm"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Instructions</h2>
        <div className="bg-gray-50 p-4 rounded-md whitespace-pre-wrap">
          {companion.instructions}
        </div>
      </div>

      {/* Description */}
      {companion.description && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Description</h2>
          <div className="text-gray-600">
            {companion.description}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="border-t pt-6 mt-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Created</span>
            <div>{new Date(companion.createdAt).toLocaleDateString()}</div>
          </div>
          <div>
            <span className="text-gray-500">Last Updated</span>
            <div>{new Date(companion.updatedAt).toLocaleDateString()}</div>
          </div>
          <div>
            <span className="text-gray-500">Visibility</span>
            <div className="capitalize">{companion.visibility}</div>
          </div>
          <div>
            <span className="text-gray-500">Creator</span>
            <div>{companion.creatorName || 'Anonymous'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
