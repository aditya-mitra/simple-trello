import { logEvent } from '../api/logger.js';

/**
 * Error popup component for displaying authentication failure messages
 * Shows popup dialogs per clarifications requirement
 */
export class ErrorPopup {
  private popup: HTMLElement | null = null;
  private isVisible: boolean = false;

  constructor() {
    logEvent('ErrorPopup initialized');
  }

  /**
   * Shows error popup with message
   */
  show(message: string, type: 'error' | 'warning' | 'info' = 'error'): void {
    this.hide(); // Close any existing popup

    this.popup = this.createPopup(message, type);
    document.body.appendChild(this.popup);

    // Animate in
    requestAnimationFrame(() => {
      this.popup?.classList.add('visible');
    });

    this.isVisible = true;

    // Auto-hide after 5 seconds for non-critical messages
    if (type !== 'error') {
      setTimeout(() => this.hide(), 5000);
    }

    logEvent('Error popup shown', { message, type });
  }

  /**
   * Hides the error popup
   */
  hide(): void {
    if (this.popup && this.isVisible) {
      this.popup.classList.remove('visible');

      // Remove from DOM after animation
      setTimeout(() => {
        if (this.popup && this.popup.parentNode) {
          this.popup.parentNode.removeChild(this.popup);
        }
        this.popup = null;
        this.isVisible = false;
      }, 300);

      logEvent('Error popup hidden');
    }
  }

  /**
   * Checks if popup is currently visible
   */
  get visible(): boolean {
    return this.isVisible;
  }

  private createPopup(message: string, type: string): HTMLElement {
    const popup = document.createElement('div');
    popup.className = `error-popup error-popup-${type}`;

    popup.innerHTML = `
      <div class="error-popup-content">
        <div class="error-popup-header">
          <div class="error-popup-icon">${this.getIcon(type)}</div>
          <div class="error-popup-title">${this.getTitle(type)}</div>
          <button class="error-popup-close" type="button">×</button>
        </div>
        <div class="error-popup-message">
          ${this.escapeHtml(message)}
        </div>
        <div class="error-popup-actions">
          <button class="error-popup-button" type="button">OK</button>
        </div>
      </div>
    `;

    this.attachPopupEventListeners(popup);

    return popup;
  }

  private attachPopupEventListeners(popup: HTMLElement): void {
    // Close button
    const closeBtn = popup.querySelector('.error-popup-close');
    closeBtn?.addEventListener('click', () => this.hide());

    // OK button
    const okBtn = popup.querySelector('.error-popup-button');
    okBtn?.addEventListener('click', () => this.hide());

    // Close on Escape key
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.hide();
        document.removeEventListener('keydown', handleKeydown);
      }
    };
    document.addEventListener('keydown', handleKeydown);

    // Close on backdrop click
    popup.addEventListener('click', (e) => {
      if (e.target === popup) {
        this.hide();
      }
    });

    // Focus management
    const okButton = popup.querySelector('.error-popup-button') as HTMLButtonElement;
    setTimeout(() => okButton?.focus(), 100);
  }

  private getIcon(type: string): string {
    switch (type) {
      case 'error': return '⚠️';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '⚠️';
    }
  }

  private getTitle(type: string): string {
    switch (type) {
      case 'error': return 'Error';
      case 'warning': return 'Warning';
      case 'info': return 'Information';
      default: return 'Error';
    }
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

/**
 * Global error popup instance
 */
let globalErrorPopup: ErrorPopup | null = null;

/**
 * Shows error popup using global instance
 */
export function showErrorPopup(message: string, type: 'error' | 'warning' | 'info' = 'error'): void {
  if (!globalErrorPopup) {
    globalErrorPopup = new ErrorPopup();
  }
  globalErrorPopup.show(message, type);
}

/**
 * Hides error popup using global instance
 */
export function hideErrorPopup(): void {
  globalErrorPopup?.hide();
}