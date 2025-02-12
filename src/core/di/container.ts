import { DIContainer } from './types';

export class Container implements DIContainer {
  private readonly instances = new Map<symbol, any>();
  private readonly factories = new Map<symbol, () => any>();
  private readonly singletons = new Set<symbol>();

  constructor() {
    // Bind methods to ensure correct 'this' context
    this.get = this.get.bind(this);
    this.register = this.register.bind(this);
    this.registerValue = this.registerValue.bind(this);
  }

  get<T>(type: symbol): T {
    // Check if we have a direct instance
    if (this.instances.has(type)) {
      return this.instances.get(type);
    }

    // Check if we have a factory
    const factory = this.factories.get(type);
    if (!factory) {
      throw new Error(`No provider found for type: ${type.toString()}`);
    }

    // Create instance
    const instance = factory();

    // If it's a singleton, store the instance
    if (this.singletons.has(type)) {
      this.instances.set(type, instance);
    }

    return instance;
  }

  register<T>(
    type: symbol,
    factory: () => T,
    options: { singleton?: boolean } = {}
  ): void {
    this.factories.set(type, factory);
    if (options.singleton) {
      this.singletons.add(type);
    }
  }

  registerValue<T>(type: symbol, value: T): void {
    this.instances.set(type, value);
  }

  // Helper method to register a singleton
  registerSingleton<T>(type: symbol, factory: () => T): void {
    this.register(type, factory, { singleton: true });
  }

  // Helper method to check if a type is registered
  has(type: symbol): boolean {
    return this.instances.has(type) || this.factories.has(type);
  }

  // Helper method to remove a registration
  remove(type: symbol): void {
    this.instances.delete(type);
    this.factories.delete(type);
    this.singletons.delete(type);
  }

  // Helper method to clear all registrations
  clear(): void {
    this.instances.clear();
    this.factories.clear();
    this.singletons.clear();
  }
}

// Create and export a global container instance
export const container = new Container();

// Create a React context provider helper
export const createProvider = <T>(type: symbol) => {
  return {
    provide: (instance: T) => {
      container.registerValue(type, instance);
      return () => container.remove(type);
    },
    get: () => container.get<T>(type),
  };
};
