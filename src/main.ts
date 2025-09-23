import { CredentialsForm } from './ui/credentials-form.js';
import { BoardsList } from './ui/boards-list.js';
import { appState } from './ui/app-state.js';
import { showErrorPopup } from './ui/error-popup.js';
import { loadCredentialsFromStorage, saveCredentialsToStorage, clearStoredCredentials } from './api/storage.js';
import { logEvent } from './api/logger.js';
import './styles/main.css';

/**
 * Main application entry point
 * Integrates all components with sessionStorage persistence
 */
class TrelloBoardsApp {
  private credentialsForm: CredentialsForm;
  private boardsList: BoardsList;
  private refreshButton: HTMLButtonElement;

  constructor() {
    this.credentialsForm = new CredentialsForm('credentials-form');
    this.boardsList = new BoardsList('boards-list');
    this.refreshButton = this.createRefreshButton();

    this.init();
    logEvent('TrelloBoardsApp initialized');
  }

  private async init(): Promise<void> {
    // Set up event handlers
    this.credentialsForm.onSubmit(async (credentials) => {
      await appState.setCredentials(credentials);
    });

    // Subscribe to state changes
    appState.subscribe((state) => {
      this.handleStateChange(state);
    });

    // Try to load stored credentials
    await this.loadStoredCredentials();

    // Add refresh button to the page
    this.addRefreshButton();

    logEvent('Application initialization complete');
  }

  private async loadStoredCredentials(): Promise<void> {
    try {
      const storedCredentials = loadCredentialsFromStorage();

      if (storedCredentials) {
        // Check if credentials need revalidation
        if (appState.needsCredentialRevalidation()) {
          logEvent('Stored credentials need revalidation');
          // Pre-fill form but don't auto-submit
          this.credentialsForm.setCredentials(storedCredentials);
        } else {
          // Auto-load with valid stored credentials
          logEvent('Loading stored credentials');
          this.credentialsForm.setCredentials(storedCredentials);
          await appState.setCredentials(storedCredentials);
        }
      } else {
        logEvent('No stored credentials found');
      }
    } catch (error) {
      logEvent('Error loading stored credentials', { error: error instanceof Error ? error.message : 'Unknown error' });
      // Clear invalid stored data
      clearStoredCredentials();
    }
  }

  private handleStateChange(state: ReturnType<typeof appState.getState>): void {
    // Update loading states
    this.credentialsForm.setLoading(state.loading);
    this.boardsList.setLoading(state.loading);

    // Update refresh button
    this.refreshButton.disabled = state.loading || !state.credentials;
    this.refreshButton.textContent = state.loading ? 'Loading...' : 'Refresh Boards';

    // Handle credentials changes
    if (state.credentials) {
      saveCredentialsToStorage(state.credentials);
    } else {
      clearStoredCredentials();
    }

    // Handle boards data
    if (state.boards.length > 0) {
      this.boardsList.setBoards(state.boards);
      this.showRefreshButton();
    } else if (!state.loading && state.credentials) {
      this.boardsList.showEmptyState();
      this.showRefreshButton();
    } else if (!state.credentials) {
      this.boardsList.clear();
      this.hideRefreshButton();
    }

    // Handle errors
    if (state.error) {
      showErrorPopup(state.error);

      // Clear credentials on authentication errors
      if (state.error.includes('credentials') || state.error.includes('Unauthorized')) {
        this.credentialsForm.clear();
      }
    }

    // Update page title with boards count
    if (state.boards.length > 0) {
      document.title = `Trello Boards (${state.boards.length}) - Display`;
    } else {
      document.title = 'Trello Boards Display';
    }

    logEvent('UI updated from state change', {
      hasCredentials: !!state.credentials,
      boardsCount: state.boards.length,
      loading: state.loading,
      hasError: !!state.error
    });
  }

  private createRefreshButton(): HTMLButtonElement {
    const button = document.createElement('button');
    button.textContent = 'Refresh Boards';
    button.className = 'refresh-button';
    button.addEventListener('click', async () => {
      await appState.refreshBoards();
    });
    return button;
  }

  private addRefreshButton(): void {
    const boardsContainer = document.getElementById('boards-list');
    if (boardsContainer) {
      const refreshContainer = document.createElement('div');
      refreshContainer.className = 'refresh-container';
      refreshContainer.appendChild(this.refreshButton);

      // Insert before boards list
      boardsContainer.insertBefore(refreshContainer, boardsContainer.firstChild);
    }
  }

  private showRefreshButton(): void {
    this.refreshButton.style.display = 'inline-block';
  }

  private hideRefreshButton(): void {
    this.refreshButton.style.display = 'none';
  }
}

/**
 * Initialize application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
  try {
    new TrelloBoardsApp();
  } catch (error) {
    console.error('Failed to initialize Trello Boards App:', error);
    showErrorPopup('Failed to initialize application. Please refresh the page.');
  }
});

// Handle application errors globally
window.addEventListener('error', (event) => {
  logEvent('Global error caught', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno
  });

  showErrorPopup('An unexpected error occurred. Please refresh the page.');
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  logEvent('Unhandled promise rejection', {
    reason: event.reason instanceof Error ? event.reason.message : 'Unknown reason'
  });

  showErrorPopup('An unexpected error occurred. Please try again.');

  // Prevent the default handling (which logs to console)
  event.preventDefault();
});