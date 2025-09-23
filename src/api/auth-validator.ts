import type { ApiCredentials } from '../types/auth.js';
import { CredentialValidation } from '../types/auth.js';
import { trelloApi } from './trello.js';

/**
 * Credential validation service
 * Validates API key and token format and functionality
 */
export class AuthValidator {

  /**
   * Validates credential format (local validation)
   */
  validateCredentialFormat(credentials: Partial<ApiCredentials>): boolean {
    return CredentialValidation.areValidCredentials(credentials);
  }

  /**
   * Validates credentials by making a test API call
   */
  async validateCredentialsWithApi(credentials: ApiCredentials): Promise<boolean> {
    try {
      // Format validation first
      if (!this.validateCredentialFormat(credentials)) {
        return false;
      }

      // Test API call to verify credentials work
      await trelloApi.fetchBoards(credentials);

      // Update validation timestamp
      credentials.lastValidated = new Date();
      credentials.isValid = true;

      return true;

    } catch (error) {
      // Mark as invalid on any error
      credentials.isValid = false;
      credentials.lastValidated = undefined;

      return false;
    }
  }

  /**
   * Validates individual API key format
   */
  validateApiKeyFormat(apiKey: string): boolean {
    return CredentialValidation.isValidApiKey(apiKey);
  }



  /**
   * Creates validated credentials object
   */
  createCredentials(apiKey: string, token: string): ApiCredentials | null {
    const credentials = { apiKey, token };

    if (this.validateCredentialFormat(credentials)) {
      return {
        ...credentials,
        isValid: false, // Will be set by API validation
        lastValidated: undefined
      };
    }

    return null;
  }

  /**
   * Checks if credentials are expired or need revalidation
   */
  needsRevalidation(credentials: ApiCredentials): boolean {
    if (!credentials.lastValidated || !credentials.isValid) {
      return true;
    }

    // Consider credentials stale after 1 hour
    const oneHour = 60 * 60 * 1000;
    const timeSinceValidation = Date.now() - credentials.lastValidated.getTime();

    return timeSinceValidation > oneHour;
  }
}

/**
 * Singleton instance for auth validator
 */
export const authValidator = new AuthValidator();
