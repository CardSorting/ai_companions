import { AuthSession } from './IAuthService';

export interface IAuthRepository {
  saveSession(session: AuthSession): Promise<void>;
  getSession(): Promise<AuthSession | null>;
  clearSession(): Promise<void>;
  updateSession(session: Partial<AuthSession>): Promise<void>;
}
