# Companions Feature

This feature implements the companions functionality using clean architecture principles and SOLID design patterns.

## Architecture Overview

The feature is organized into several layers:

### Core Layer (`/core`)
- Contains core business logic, interfaces, and types
- Defines contracts between layers
- Houses error handling and shared types

### Infrastructure Layer (`/infrastructure`)
- Implements data access and external service integration
- Contains HTTP client implementation
- Handles API communication and error handling
- Implements repository pattern

### Application Layer (`/application`)
- Contains application-specific business logic
- Implements use cases through services
- Provides React hooks for UI integration
- Manages state and side effects

### Types Layer (`/types`)
- Defines domain models and DTOs
- Contains shared type definitions
- Defines validation interfaces

## Key Components

### HTTP Client
- `AxiosQueryClient`: Implements HTTP communication with error handling and request cancellation
- `InterceptorManager`: Manages request/response interceptors
- `RequestFactory`: Creates standardized HTTP requests
- `HttpErrorHandler`: Centralizes error handling logic

### Repository
- `CompanionRepository`: Implements data access layer
- Handles API communication through query client
- Manages data transformation and error handling

### Service
- `CompanionService`: Implements business logic
- Handles validation and data transformation
- Provides high-level operations for companions

### React Hooks
- `useCompanions`: Manages list of companions with filtering and pagination
- `useCompanion`: Handles single companion operations (fetch, update, delete)
- `useCompanionCreation`: Manages companion creation process
- `useCompanionForm`: Handles form state and validation

## Usage Examples

### Fetching Companions
```typescript
import { useCompanions } from '@features/companions';

function CompanionList() {
  const { companions, isLoading, error } = useCompanions({
    filters: {
      page: 1,
      pageSize: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    }
  });

  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;

  return <div>{companions.map(companion => (
    <CompanionCard key={companion.id} companion={companion} />
  ))}</div>;
}
```

### Creating a Companion
```typescript
import { useCompanionCreation, useCompanionForm } from '@features/companions';

function CreateCompanionForm() {
  const { create, isLoading } = useCompanionCreation();
  const { formData, setFormData, errors, validateForm } = useCompanionForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const companion = await create(formData);
      // Handle success
    } catch (error) {
      // Handle error
    }
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### Managing a Single Companion
```typescript
import { useCompanion } from '@features/companions';

function CompanionDetail({ id }: { id: string }) {
  const { 
    companion, 
    isLoading, 
    error,
    update,
    remove 
  } = useCompanion({ id });

  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;
  if (!companion) return <NotFound />;

  return <div>
    <h1>{companion.name}</h1>
    <button onClick={() => update({ name: 'New Name' })}>
      Update
    </button>
    <button onClick={remove}>Delete</button>
  </div>;
}
```

## Error Handling

The feature implements a comprehensive error handling strategy:

1. HTTP-level errors are caught and transformed into domain-specific errors
2. Validation errors are handled at the service layer
3. All errors are properly typed and include relevant context
4. React hooks provide error state and handling utilities

## Testing

Each layer can be tested in isolation:

- Infrastructure: Test HTTP client and repository implementations
- Application: Test service logic and hooks
- Core: Test business logic and validation rules

## Contributing

When adding new functionality:

1. Define interfaces in the core layer
2. Implement in the appropriate layer
3. Update exports in index.ts
4. Add tests
5. Update documentation

## Best Practices

1. Always use the provided hooks for data access
2. Handle loading and error states
3. Implement proper cleanup in components
4. Use TypeScript for type safety
5. Follow the established architectural patterns
