export const DI_TYPES = {
  // HTTP
  HttpClient: Symbol('HttpClient'),

  // Auth
  AuthService: Symbol('AuthService'),
  AuthRepository: Symbol('AuthRepository'),

  // Chat
  ChatService: Symbol('ChatService'),
  ChatRepository: Symbol('ChatRepository'),

  // API Base URL
  ApiBaseUrl: Symbol('ApiBaseUrl'),
  SupabaseUrl: Symbol('SupabaseUrl'),
  SupabaseAnonKey: Symbol('SupabaseAnonKey'),
  OpenRouterApiKey: Symbol('OpenRouterApiKey'),
} as const;

export interface DIContainer {
  get<T>(type: symbol): T;
  register<T>(type: symbol, factory: () => T, options?: { singleton?: boolean }): void;
  registerValue<T>(type: symbol, value: T): void;
  registerSingleton<T>(type: symbol, factory: () => T): void;
  has(type: symbol): boolean;
  remove(type: symbol): void;
  clear(): void;
}
