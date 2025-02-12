import { CompanionService } from '../services/companion.service';
import { getCompanionRepository } from '../../infrastructure/factories/companion-client.factory';

// Initialize the service
let companionServicePromise: Promise<CompanionService>;

// Create and export an async function to get the service instance
export async function getCompanionService(): Promise<CompanionService> {
  if (!companionServicePromise) {
    companionServicePromise = getCompanionRepository().then(repository => {
      return new CompanionService(repository);
    });
  }
  return await companionServicePromise;
}
