export interface AuthProvider {
  id: string;
  email?: string;
  avatar_url?: string;
  provider: 'email' | 'google' | 'github';
}

export interface AuthSession {
  user: AuthProvider;
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

export interface IAuthService {
  signInWithEmail(email: string): Promise<void>;
  signInWithProvider(provider: 'google' | 'github'): Promise<void>;
  signOut(): Promise<void>;
  getCurrentSession(): Promise<AuthSession | null>;
  refreshSession(): Promise<AuthSession>;
  onAuthStateChange(callback: (session: AuthSession | null) => void): () => void;
}
