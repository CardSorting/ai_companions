import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/UI/Button';
import { useCompanion } from '../../application/hooks/useCompanion';
import { useCompanionForm } from '../../application/hooks/useCompanionCreation';
import { ApiError } from '../../core/errors/api-errors';
import { CompanionFormData } from '../../types/companion.types';

interface CompanionEditorProps {
  id: string;
  onSaved?: () => void;
}

export function CompanionEditor({ id, onSaved }: CompanionEditorProps) {
  const navigate = useNavigate();
  const { companion, update, isLoading: isSaving, error } = useCompanion({ id });
  const { 
    formData, 
    setFormData, 
    errors: validationErrors, 
    validateForm,
    resetForm
  } = useCompanionForm();

  // Initialize form with companion data when loaded
  useEffect(() => {
    if (companion) {
      setFormData({
        name: companion.name,
        personalityTraits: companion.personalityTraits,
        instructions: companion.instructions,
        description: companion.description || '',
        visibility: companion.visibility,
        imageUrl: companion.imageUrl,
        imageUrlThumbnail: companion.imageUrlThumbnail
      });
    }
  }, [companion, setFormData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await update(formData);
      onSaved?.();
      navigate('/companions');
    } catch (err) {
      // Error is handled by the hook and displayed in the UI
      console.error('Error updating companion:', err);
    }
  };

  const handleCancel = () => {
    resetForm();
    navigate('/companions');
  };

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
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Edit Companion</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 mb-6">
          {error instanceof ApiError ? error.message : 'An error occurred'}
        </div>
      )}

      <div className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {validationErrors.name && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
          )}
        </div>

        {/* Personality Traits */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Personality Traits
          </label>
          <input
            type="text"
            value={formData.personalityTraits.join(', ')}
            onChange={(e) => setFormData({ 
              personalityTraits: e.target.value.split(',').map(t => t.trim()) 
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Friendly, Helpful, Creative (comma-separated)"
          />
          {validationErrors.personalityTraits && (
            <p className="mt-1 text-sm text-red-600">
              {validationErrors.personalityTraits}
            </p>
          )}
        </div>

        {/* Instructions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Instructions
          </label>
          <textarea
            value={formData.instructions}
            onChange={(e) => setFormData({ instructions: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          {validationErrors.instructions && (
            <p className="mt-1 text-sm text-red-600">
              {validationErrors.instructions}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ description: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        {/* Visibility */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Visibility
          </label>
          <select
            value={formData.visibility}
            onChange={(e) => setFormData({ 
              visibility: e.target.value as CompanionFormData['visibility']
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </form>
  );
}
