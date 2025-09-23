/**
 * API credentials interface for Trello authentication
 */
export interface ApiCredentials {
  /** Trello API key (required, 32-character hex string) */
  apiKey: string;

  /** User authorization token (required, 64-character hex string) */
  token: string;

  /** Validation status (computed) */
  isValid?: boolean;

  /** Last successful API call timestamp */
  lastValidated?: Date;
}

/**
 * Credential validation rules
 */
export const CredentialValidation = {
  /** Validates API key format (32 hex characters) */
  isValidApiKey: (apiKey: string): boolean =>
    apiKey.length === 32 && /^[a-f0-9]{32}$/i.test(apiKey),



  /** Validates complete credentials */
  areValidCredentials: (credentials: Partial<ApiCredentials>): credentials is ApiCredentials =>
    !!credentials.apiKey &&
    !!credentials.token &&
    CredentialValidation.isValidApiKey(credentials.apiKey)
};

/**
 * Security constraints for credential handling
 */
export const SecurityConstraints = {
  /** Never log sensitive credentials */
  NEVER_LOG_CREDENTIALS: true,

  /** Use sessionStorage only (cleared on tab close) */
  USE_SESSION_STORAGE_ONLY: true,

  /** Clear immediately on authentication errors */
  CLEAR_ON_AUTH_ERROR: true
} as const;
