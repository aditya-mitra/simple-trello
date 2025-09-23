import type { AppState, StateUpdate } from '../types/state.js';
import type { ApiCredentials } from '../types/auth.js';
import type { Board } from '../types/trello.js';
import { initialAppState, ErrorMessages } from '../types/state.js';
import { trelloApi } from '../api/trello.js';
import { authValidator } from '../api/auth-validator.js';
import { resetRetryCount } from '../api/error-handler.js';
import { logEvent } from '../api/logger.js';

/**
 * Application state manager
 * Manages credentials, boards, loading, and error states
 */
export class AppStateManager {
  private state: AppState;
  private listeners: Array<(state: AppState) => void> = [];

  constructor() {
    this.state = { ...initialAppState };
    logEvent('AppStateManager initialized');
  }

  /**
   * Gets current application state (readonly)
   */
  getState(): Readonly<AppState> {
    return { ...this.state };
  }

  /**
   * Updates application state and notifies listeners
   */
  updateState(updates: StateUpdate): void {
    const previousState = { ...this.state };
    this.state = { ...this.state, ...updates };

    logEvent('State updated', {
      hasCredentials: !!this.state.credentials,
      boardsCount: this.state.boards.length,
      loading: this.state.loading,
      hasError: !!this.state.error
    });

    // Notify all listeners
    this.listeners.forEach(listener => {
      try {
        listener(this.getState());
      } catch (error) {
        console.error('Error in state listener:', error);
      }
    });
  }

  /**
   * Subscribes to state changes
   */
  subscribe(listener: (state: AppState) => void): () => void {
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  /**
   * Sets credentials and validates them
   */
  async setCredentials(credentials: ApiCredentials): Promise<void> {
    this.updateState({
      credentials,
      loading: true,
      error: null
    });

    try {
      // Validate credentials with API call
      const isValid = await authValidator.validateCredentialsWithApi(credentials);

      if (isValid) {
        // Fetch boards on successful validation
        await this.fetchBoards();
        resetRetryCount();
      } else {
        this.updateState({
          credentials: null,
          loading: false,
          error: ErrorMessages.INVALID_CREDENTIALS
        });
      }
    } catch (error) {
      this.updateState({
        credentials: null,
        loading: false,
        error: this.getErrorMessage(error)
      });
    }
  }

  /**
   * Fetches boards using current credentials
   */
  async fetchBoards(): Promise<void> {
    if (!this.state.credentials) {
      this.updateState({ error: 'No credentials available' });
      return;
    }

    this.updateState({ loading: true, error: null });

    try {
      const boards = await trelloApi.fetchBoards(this.state.credentials);

      this.updateState({
        boards,
        loading: false,
        error: null,
        lastRefresh: new Date()
      });

      logEvent('Boards fetched successfully', { boardsCount: boards.length });

    } catch (error) {
      this.updateState({
        loading: false,
        error: this.getErrorMessage(error)
      });
    }
  }

  /**
   * Refreshes boards data (manual refresh per requirements)
   */
  async refreshBoards(): Promise<void> {
    if (!this.state.credentials) {
      return;
    }

    logEvent('Manual boards refresh requested');
    await this.fetchBoards();
  }

  /**
   * Clears all application state
   */
  clearState(): void {
    this.updateState({
      credentials: null,
      boards: [],
      loading: false,
      error: null,
      lastRefresh: undefined
    });

    logEvent('Application state cleared');
  }

  /**
   * Sets loading state
   */
  setLoading(loading: boolean): void {
    this.updateState({ loading });
  }

  /**
   * Sets error message
   */
  setError(error: string | null): void {
    this.updateState({ error });
  }

  /**
   * Checks if credentials need revalidation
   */
  needsCredentialRevalidation(): boolean {
    if (!this.state.credentials) {
      return true;
    }

    return authValidator.needsRevalidation(this.state.credentials);
  }

  /**
   * Gets user-friendly error message
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      // Map specific errors to user-friendly messages
      if (error.message.includes('Invalid credentials')) {
        return ErrorMessages.INVALID_CREDENTIALS;
      }
      if (error.message.includes('Failed to fetch') || error.message.includes('Network')) {
        return ErrorMessages.CONNECTION_FAILED;
      }
      if (error.message.includes('429')) {
        return ErrorMessages.RATE_LIMITED;
      }
      if (error.message.includes('403')) {
        return ErrorMessages.INSUFFICIENT_PERMISSIONS;
      }
      if (error.message.includes('500')) {
        return ErrorMessages.SERVICE_UNAVAILABLE;
      }

      return error.message;
    }

    return ErrorMessages.GENERIC_ERROR;
  }

  /**
   * Gets current boards count
   */
  getBoardsCount(): number {
    return this.state.boards.length;
  }

  /**
   * Checks if app is currently loading
   */
  isLoading(): boolean {
    return this.state.loading;
  }

  /**
   * Checks if app has valid credentials
   */
  hasValidCredentials(): boolean {
    return !!(this.state.credentials?.isValid);
  }

  /**
   * Gets current error message
   */
  getCurrentError(): string | null {
    return this.state.error;
  }
}

/**
 * Global app state manager instance
 */
export const appState = new AppStateManager();