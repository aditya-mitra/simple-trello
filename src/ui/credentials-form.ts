import type { ApiCredentials } from '../types/auth.js';
import { authValidator } from '../api/auth-validator.js';
import { logEvent } from '../api/logger.js';

/**
 * Credentials input form component for API key and token entry
 * Displays at the top of the page per requirements
 */
export class CredentialsForm {
  private container: HTMLElement;
  private apiKeyInput: HTMLInputElement;
  private tokenInput: HTMLInputElement;
  private submitButton: HTMLButtonElement;
  private onCredentialsSubmit?: (credentials: ApiCredentials) => void;

  constructor(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    this.container = container;

    this.apiKeyInput = this.createInput('text', 'trello-api-key', 'Enter your Trello API Key (32 characters)');
    this.tokenInput = this.createInput('text', 'trello-token', 'Enter your Trello Token (64 characters)');
    this.submitButton = this.createSubmitButton();

    this.render();
    this.attachEventListeners();

    logEvent('CredentialsForm initialized');
  }

  /**
   * Sets callback for when credentials are submitted
   */
  onSubmit(callback: (credentials: ApiCredentials) => void): void {
    this.onCredentialsSubmit = callback;
  }

  /**
   * Shows loading state during authentication
   */
  setLoading(loading: boolean): void {
    this.submitButton.disabled = loading;
    this.submitButton.textContent = loading ? 'Validating...' : 'Connect to Trello';
    this.apiKeyInput.disabled = loading;
    this.tokenInput.disabled = loading;

    if (loading) {
      this.submitButton.classList.add('loading');
    } else {
      this.submitButton.classList.remove('loading');
    }
  }

  /**
   * Shows validation error for specific field
   */
  showFieldError(field: 'apiKey' | 'token', message: string): void {
    const input = field === 'apiKey' ? this.apiKeyInput : this.tokenInput;
    input.classList.add('error');
    input.title = message;

    // Clear error on next input
    input.addEventListener('input', () => {
      input.classList.remove('error');
      input.title = '';
    }, { once: true });
  }

  /**
   * Pre-fills credentials (for testing or restored sessions)
   */
  setCredentials(credentials: ApiCredentials): void {
    this.apiKeyInput.value = credentials.apiKey;
    this.tokenInput.value = credentials.token;
  }

  /**
   * Clears all input fields
   */
  clear(): void {
    this.apiKeyInput.value = '';
    this.tokenInput.value = '';
    this.apiKeyInput.classList.remove('error');
    this.tokenInput.classList.remove('error');
  }

  private createInput(type: string, id: string, placeholder: string): HTMLInputElement {
    const input = document.createElement('input');
    input.type = type;
    input.id = id;
    input.placeholder = placeholder;
    input.className = 'credentials-input';
    return input;
  }

  private createSubmitButton(): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Connect to Trello';
    button.className = 'submit-button';
    return button;
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="credentials-form">
        <h2>Connect to Trello</h2>
        <div class="form-group">
          <label for="trello-api-key">API Key:</label>
          ${this.apiKeyInput.outerHTML}
        </div>
        <div class="form-group">
          <label for="trello-token">Token:</label>
          ${this.tokenInput.outerHTML}
        </div>
        <div class="form-actions">
          ${this.submitButton.outerHTML}
        </div>
        <div class="help-text">
          <p>
            <a href="https://trello.com/power-ups/admin" target="_blank">Get your API key</a> |
            <a href="#" id="generate-token-link">Generate token</a>
          </p>
        </div>
      </div>
    `;

    // Re-get references to rendered elements
    this.apiKeyInput = this.container.querySelector('#trello-api-key') as HTMLInputElement;
    this.tokenInput = this.container.querySelector('#trello-token') as HTMLInputElement;
    this.submitButton = this.container.querySelector('.submit-button') as HTMLButtonElement;
  }

  private attachEventListeners(): void {
    // Submit button click
    this.submitButton.addEventListener('click', () => this.handleSubmit());

    // Enter key submission
    [this.apiKeyInput, this.tokenInput].forEach(input => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleSubmit();
        }
      });
    });

    // Generate token link
    const generateTokenLink = this.container.querySelector('#generate-token-link');
    generateTokenLink?.addEventListener('click', (e) => {
      e.preventDefault();
      this.handleGenerateToken();
    });

    // Real-time validation feedback
    this.apiKeyInput.addEventListener('input', () => this.validateApiKeyInput());
    this.tokenInput.addEventListener('input', () => this.validateTokenInput());
  }

  private handleSubmit(): void {
    const apiKey = this.apiKeyInput.value.trim();
    const token = this.tokenInput.value.trim();

    // Validate inputs
    let hasError = false;

    if (!authValidator.validateApiKeyFormat(apiKey)) {
      this.showFieldError('apiKey', 'API key must be 32 hex characters');
      hasError = true;
    }



    if (hasError) {
      return;
    }

    // Create credentials and submit
    const credentials = authValidator.createCredentials(apiKey, token);
    if (credentials && this.onCredentialsSubmit) {
      logEvent('Credentials submitted');
      this.onCredentialsSubmit(credentials);
    }
  }

  private handleGenerateToken(): void {
    const apiKey = this.apiKeyInput.value.trim();
    if (!authValidator.validateApiKeyFormat(apiKey)) {
      this.showFieldError('apiKey', 'Enter a valid API key first');
      return;
    }

    const tokenUrl = `https://trello.com/1/authorize?key=${apiKey}&name=Trello+Boards+Display&expiration=30days&response_type=token&scope=read`;
    window.open(tokenUrl, '_blank');

    logEvent('Token generation requested');
  }

  private validateApiKeyInput(): void {
    const apiKey = this.apiKeyInput.value.trim();
    if (apiKey && !authValidator.validateApiKeyFormat(apiKey)) {
      this.apiKeyInput.classList.add('warning');
    } else {
      this.apiKeyInput.classList.remove('warning');
    }
  }

  private validateTokenInput(): void {
    // Token validation removed - accept any non-empty token
    this.tokenInput.classList.remove('warning');
  }
}
