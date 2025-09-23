import type { ApiCredentials } from '../types/auth.js';
import { CredentialValidation, SecurityConstraints } from '../types/auth.js';
import { logEvent } from './logger.js';

/**
 * Storage service for credential persistence
 * Uses sessionStorage with security constraints per constitutional requirements
 */

const STORAGE_KEYS = {
  CREDENTIALS: 'trello_api_credentials',
  LAST_VALIDATION: 'trello_last_validation'
} as const;

/**
 * Saves API credentials to sessionStorage with security constraints
 */
export function saveCredentialsToStorage(credentials: ApiCredentials): void {
  try {
    // Validate credentials before storing
    if (!CredentialValidation.areValidCredentials(credentials)) {
      throw new Error('Invalid credentials format');
    }

    // Create storage object without sensitive data logging
    const storageData = {
      apiKey: credentials.apiKey,
      token: credentials.token,
      isValid: credentials.isValid,
      lastValidated: credentials.lastValidated?.toISOString()
    };

    sessionStorage.setItem(STORAGE_KEYS.CREDENTIALS, JSON.stringify(storageData));

    logEvent('Credentials saved to storage', {
      hasApiKey: !!credentials.apiKey,
      hasToken: !!credentials.token,
      isValid: credentials.isValid
    });

  } catch (error) {
    logEvent('Failed to save credentials', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    // Clear on error per security constraints
    if (SecurityConstraints.CLEAR_ON_AUTH_ERROR) {
      clearStoredCredentials();
    }
  }
}

/**
 * Loads API credentials from sessionStorage
 */
export function loadCredentialsFromStorage(): ApiCredentials | null {
  try {
    const storedData = sessionStorage.getItem(STORAGE_KEYS.CREDENTIALS);

    if (!storedData) {
      return null;
    }

    const parsedData = JSON.parse(storedData);

    // Validate stored data structure
    if (!parsedData.apiKey || !parsedData.token) {
      throw new Error('Invalid stored credentials structure');
    }

    const credentials: ApiCredentials = {
      apiKey: parsedData.apiKey,
      token: parsedData.token,
      isValid: parsedData.isValid || false,
      lastValidated: parsedData.lastValidated ? new Date(parsedData.lastValidated) : undefined
    };

    // Validate credential format
    if (!CredentialValidation.areValidCredentials(credentials)) {
      throw new Error('Invalid credentials format in storage');
    }

    logEvent('Credentials loaded from storage', {
      hasApiKey: !!credentials.apiKey,
      hasToken: !!credentials.token,
      isValid: credentials.isValid,
      lastValidated: !!credentials.lastValidated
    });

    return credentials;

  } catch (error) {
    logEvent('Failed to load credentials', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    // Clear invalid data
    clearStoredCredentials();
    return null;
  }
}

/**
 * Clears stored credentials from sessionStorage
 */
export function clearStoredCredentials(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.CREDENTIALS);
    sessionStorage.removeItem(STORAGE_KEYS.LAST_VALIDATION);

    logEvent('Credentials cleared from storage');

  } catch (error) {
    logEvent('Failed to clear credentials', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Checks if credentials are stored
 */
export function hasStoredCredentials(): boolean {
  return sessionStorage.getItem(STORAGE_KEYS.CREDENTIALS) !== null;
}

/**
 * Updates only the validation status of stored credentials
 */
export function updateCredentialValidation(isValid: boolean, lastValidated?: Date): void {
  try {
    const existingCredentials = loadCredentialsFromStorage();

    if (!existingCredentials) {
      return;
    }

    existingCredentials.isValid = isValid;
    existingCredentials.lastValidated = lastValidated;

    saveCredentialsToStorage(existingCredentials);

    logEvent('Credential validation status updated', {
      isValid,
      lastValidated: !!lastValidated
    });

  } catch (error) {
    logEvent('Failed to update credential validation', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Gets storage usage information (for debugging)
 */
export function getStorageInfo(): {
  hasCredentials: boolean;
  sessionStorageAvailable: boolean;
  storageSize: number;
} {
  try {
    const hasCredentials = hasStoredCredentials();
    const sessionStorageAvailable = typeof sessionStorage !== 'undefined';

    let storageSize = 0;
    if (sessionStorageAvailable) {
      const credentialsData = sessionStorage.getItem(STORAGE_KEYS.CREDENTIALS);
      storageSize = credentialsData ? credentialsData.length : 0;
    }

    return {
      hasCredentials,
      sessionStorageAvailable,
      storageSize
    };

  } catch (error) {
    return {
      hasCredentials: false,
      sessionStorageAvailable: false,
      storageSize: 0
    };
  }
}

/**
 * Security cleanup - should be called on authentication errors
 */
export function securityCleanup(): void {
  if (SecurityConstraints.CLEAR_ON_AUTH_ERROR) {
    clearStoredCredentials();

    // Clear any other sensitive session data
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith('trello_')) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => {
      sessionStorage.removeItem(key);
    });

    logEvent('Security cleanup completed');
  }
}