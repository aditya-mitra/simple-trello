/**
 * ErrorHandlerComponent for error display and retry mechanisms
 */
export class ErrorHandlerComponent {
  public onRetry: () => void = () => {};
  public onDismiss: () => void = () => {};

  private currentError: Error | null = null;

  private elements = {
    errorSection: document.getElementById('error-section')!,
    errorText: document.getElementById('error-text')!,
    retryBtn: document.getElementById('retry-btn')!,
    clearErrorBtn: document.getElementById('clear-error-btn')!
  };

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    this.elements.retryBtn.addEventListener('click', () => {
      this.handleRetry();
    });

    this.elements.clearErrorBtn.addEventListener('click', () => {
      this.handleDismiss();
    });

    // Allow ESC key to dismiss error
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isErrorVisible()) {
        this.handleDismiss();
      }
    });
  }

  /**
   * Show error with message
   */
  public showError(error: Error): void {
    this.currentError = error;

    // Set error message
    this.elements.errorText.textContent = this.formatErrorMessage(error);

    // Show error section
    this.elements.errorSection.classList.remove('hidden');

    // Focus on retry button for keyboard accessibility
    this.elements.retryBtn.focus();

    // Auto-hide after 10 seconds for non-critical errors
    if (!this.isCriticalError(error)) {
      setTimeout(() => {
        if (this.currentError === error) {
          this.hideError();
        }
      }, 10000);
    }
  }

  /**
   * Hide error display
   */
  public hideError(): void {
    this.currentError = null;
    this.elements.errorSection.classList.add('hidden');
    // Don't call onDismiss here to avoid circular calls
  }

  /**
   * Check if error is currently visible
   */
  public isErrorVisible(): boolean {
    return !this.elements.errorSection.classList.contains('hidden');
  }

  /**
   * Handle retry button click
   */
  private handleRetry(): void {
    this.hideError();
    this.onRetry();
  }

  /**
   * Handle dismiss button click
   */
  private handleDismiss(): void {
    this.hideError();
    this.onDismiss();
  }

  /**
   * Format error message for user display
   */
  private formatErrorMessage(error: Error): string {
    const message = error.message;

    // Map common API errors to user-friendly messages
    if (message.includes('Invalid API credentials')) {
      return 'Invalid API credentials. Please check your API key and token.';
    }

    if (message.includes('API rate limit exceeded')) {
      return 'API rate limit exceeded. Please wait a moment and try again.';
    }

    if (message.includes('Network request failed') || message.includes('fetch')) {
      return 'Network connection error. Please check your internet connection and try again.';
    }

    if (message.includes('Access denied') || message.includes('403')) {
      return 'Access denied. You may not have permission to access this resource.';
    }

    if (message.includes('not found') || message.includes('404')) {
      return 'Resource not found. The board or card may have been deleted.';
    }

    if (message.includes('500') || message.includes('502') || message.includes('503')) {
      return 'Server temporarily unavailable. Please try again in a few moments.';
    }

    // Return original message if no specific mapping
    return message;
  }

  /**
   * Determine if error is critical (should not auto-hide)
   */
  private isCriticalError(error: Error): boolean {
    const message = error.message.toLowerCase();

    // Critical errors that require user action
    const criticalKeywords = [
      'invalid api credentials',
      'access denied',
      'permission'
    ];

    return criticalKeywords.some(keyword => message.includes(keyword));
  }

  /**
   * Show specific error types with custom actions
   */
  public showNetworkError(): void {
    const error = new Error('Network connection error. Please check your internet connection.');
    this.showError(error);
  }

  public showAuthError(): void {
    const error = new Error('Authentication failed. Please check your API credentials.');
    this.showError(error);
  }

  public showRateLimitError(): void {
    const error = new Error('API rate limit exceeded. Please wait and try again.');
    this.showError(error);
  }

  public showPermissionError(): void {
    const error = new Error('Access denied. You may not have permission for this action.');
    this.showError(error);
  }

  public showServerError(): void {
    const error = new Error('Server error. Please try again later.');
    this.showError(error);
  }

  /**
   * Get current error
   */
  public getCurrentError(): Error | null {
    return this.currentError;
  }

  /**
   * Clear current error without triggering callbacks
   */
  public clearError(): void {
    this.currentError = null;
    this.elements.errorSection.classList.add('hidden');
  }
}