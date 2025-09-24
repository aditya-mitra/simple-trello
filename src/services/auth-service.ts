import { StorageService } from './storage-service.js';
import { TrelloApiClient, TrelloConfig } from './trello-api-client.js';

/**
 * Credentials interface
 */
export interface TrelloCredentials {
  apiKey: string;
  token: string;
}

/**
 * AuthService for API authentication and credential management
 */
export class AuthService {
  private storageService: StorageService;
  private apiClient: TrelloApiClient | null = null;

  constructor() {
    this.storageService = new StorageService();
  }

  /**
   * Authenticate with provided credentials
   */
  async authenticate(credentials: TrelloCredentials): Promise<TrelloApiClient> {
    // Validate credentials format
    this.validateCredentials(credentials);

    // Create API client
    const config: TrelloConfig = {
      baseUrl: 'https://api.trello.com',
      apiKey: credentials.apiKey,
      token: credentials.token
    };

    const client = new TrelloApiClient(config);

    // Test credentials by making a simple API call
    try {
      await client.getUserBoards();
    } catch (error) {
      throw new Error(`Authentication failed: ${error instanceof Error ? error.message : 'Invalid credentials'}`);
    }

    // Store credentials if authentication successful
    this.storageService.setApiCredentials(credentials.apiKey, credentials.token);
    this.apiClient = client;

    return client;
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return this.storageService.hasApiCredentials() && this.apiClient !== null;
  }

  /**
   * Get current API client (if authenticated)
   */
  getApiClient(): TrelloApiClient | null {
    return this.apiClient;
  }

  /**
   * Get stored credentials
   */
  getStoredCredentials(): TrelloCredentials | null {
    const stored = this.storageService.getApiCredentials();

    if (!stored.apiKey || !stored.token) {
      return null;
    }

    return {
      apiKey: stored.apiKey,
      token: stored.token
    };
  }

  /**
   * Attempt to restore authentication from stored credentials
   */
  async restoreAuthentication(): Promise<TrelloApiClient | null> {
    const storedCredentials = this.getStoredCredentials();

    if (!storedCredentials) {
      return null;
    }

    try {
      return await this.authenticate(storedCredentials);
    } catch (error) {
      // Clear invalid stored credentials
      this.clearAuthentication();
      throw error;
    }
  }

  /**
   * Clear authentication and stored credentials
   */
  clearAuthentication(): void {
    this.apiClient = null;
    this.storageService.clearApiCredentials();
  }

  /**
   * Refresh API client with new credentials
   */
  async refreshCredentials(credentials: TrelloCredentials): Promise<TrelloApiClient> {
    this.clearAuthentication();
    return await this.authenticate(credentials);
  }

  /**
   * Validate credentials format
   */
  private validateCredentials(credentials: TrelloCredentials): void {
    if (!credentials.apiKey || typeof credentials.apiKey !== 'string') {
      throw new Error('API key is required and must be a string');
    }

    if (!credentials.token || typeof credentials.token !== 'string') {
      throw new Error('Token is required and must be a string');
    }

    // Basic format validation
    if (credentials.apiKey.length < 10) {
      throw new Error('API key appears to be invalid (too short)');
    }

    if (credentials.token.length < 10) {
      throw new Error('Token appears to be invalid (too short)');
    }

    // Check for common format issues
    if (credentials.apiKey.includes(' ') || credentials.token.includes(' ')) {
      throw new Error('API key and token should not contain spaces');
    }
  }

  /**
   * Get authentication status info
   */
  getAuthStatus(): {
    isAuthenticated: boolean;
    hasStoredCredentials: boolean;
    lastAuthTime?: Date;
  } {
    return {
      isAuthenticated: this.isAuthenticated(),
      hasStoredCredentials: this.storageService.hasApiCredentials(),
      lastAuthTime: this.storageService.getLastSyncTime() || undefined
    };
  }

  /**
   * Test current authentication
   */
  async testAuthentication(): Promise<boolean> {
    if (!this.apiClient) {
      return false;
    }

    try {
      await this.apiClient.getUserBoards();
      return true;
    } catch (error) {
      // Authentication failed, clear it
      this.clearAuthentication();
      return false;
    }
  }

  /**
   * Handle authentication errors with user-friendly messages
   */
  handleAuthError(error: unknown): Error {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();

      if (message.includes('401') || message.includes('unauthorized')) {
        return new Error('Invalid API credentials. Please check your API key and token.');
      }

      if (message.includes('403') || message.includes('forbidden')) {
        return new Error('Access denied. Your API credentials may not have sufficient permissions.');
      }

      if (message.includes('network') || message.includes('fetch')) {
        return new Error('Network error during authentication. Please check your internet connection.');
      }

      return error;
    }

    return new Error('Authentication failed for an unknown reason');
  }
}