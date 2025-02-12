import { CompanionService } from '../services/companion.service';
import { CompanionClientFactory } from '../../infrastructure/factories/companion-client.factory';

export class CompanionServiceFactory {
  static createDefault(): CompanionService {
    const repository = CompanionClientFactory.createDefault();
    return new CompanionService(repository);
  }

  static createWithConfig(config: {
    baseURL: string;
    defaultTimeout?: number;
    headers?: Record<string, string>;
  }): CompanionService {
    const repository = CompanionClientFactory.createRepository(config);
    return new CompanionService(repository);
  }
}

// Export a singleton instance using default configuration
export const companionService = CompanionServiceFactory.createDefault();
