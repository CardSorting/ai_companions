import React, { createContext, useContext, ReactNode } from 'react';
import { DIContainer } from './types';
import { container } from './container';

const DIContext = createContext<DIContainer | null>(null);

interface DIProviderProps {
  children: ReactNode;
  container: DIContainer;
}

export const DIProvider: React.FC<DIProviderProps> = ({ 
  children, 
  container 
}) => {
  return (
    <DIContext.Provider value={container}>
      {children}
    </DIContext.Provider>
  );
};

export const useDI = () => {
  const container = useContext(DIContext);
  if (!container) {
    throw new Error('useDI must be used within a DIProvider');
  }
  return container;
};

export const useService = <T,>(type: symbol): T => {
  const container = useDI();
  return container.get<T>(type);
};

// Helper hook for injecting multiple services
export const useServices = <T extends Record<string, symbol>>(
  types: T
): { [K in keyof T]: any } => {
  const container = useDI();
  const services: any = {};

  for (const [key, type] of Object.entries(types)) {
    services[key] = container.get(type);
  }

  return services;
};

// Default provider that uses the global container
export const DefaultDIProvider: React.FC<{ children: ReactNode }> = ({ 
  children 
}) => {
  return <DIProvider container={container}>{children}</DIProvider>;
};

// Helper to create a provider for a specific service
export const createServiceProvider = <T,>(type: symbol) => {
  return {
    Provider: ({ children, service }: { children: ReactNode; service: T }) => {
      const di = useDI();
      
      React.useEffect(() => {
        di.registerValue(type, service);
        return () => di.remove(type);
      }, [di, service]);

      return <>{children}</>;
    },
    useService: () => useService<T>(type),
  };
};
