import type { Board } from './trello.js';
import type { ApiCredentials } from './auth.js';

/**
 * Application state interface for managing overall app state
 */
export interface AppState {
  /** Current API credentials (null when not authenticated) */
  credentials: ApiCredentials | null;

  /** Array of user's boards */
  boards: Board[];

  /** Loading state indicator */
  loading: boolean;

  /** Error message (null when no error) */
  error: string | null;

  /** Last refresh timestamp */
  lastRefresh?: Date;
}

/**
 * Initial application state
 */
export const initialAppState: AppState = {
  credentials: null,
  boards: [],
  loading: false,
  error: null
};

/**
 * State transition types
 */
export type StateUpdate = {
  credentials?: ApiCredentials | null;
  boards?: Board[];
  loading?: boolean;
  error?: string | null;
  lastRefresh?: Date;
};

/**
 * Error types for user-friendly messages
 */
export const ErrorMessages = {
  INVALID_CREDENTIALS: 'Invalid API credentials. Please check your API key and token.',
  CONNECTION_FAILED: 'Connection failed. Please check your internet connection.',
  RATE_LIMITED: 'Too many requests. Please wait and try again.',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to access boards.',
  SERVICE_UNAVAILABLE: 'Trello service is currently unavailable. Please try again later.',
  GENERIC_ERROR: 'An unexpected error occurred. Please try again.'
} as const;

/**
 * Loading states for different operations
 */
export const LoadingStates = {
  IDLE: false,
  LOADING_BOARDS: true,
  VALIDATING_CREDENTIALS: true
} as const;