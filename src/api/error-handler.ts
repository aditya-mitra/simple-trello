import { ErrorMessages } from '../types/state.js';
import { showErrorPopup } from '../ui/error-popup.js';

/**
 * API error handler for user-friendly error display
 * Handles common HTTP status codes with appropriate user messages
 */
export async function handleApiError(response: Response): Promise<void> {
  const status = response.status;

  switch (status) {
    case 401:
      showErrorPopup(ErrorMessages.INVALID_CREDENTIALS);
      break;

    case 403:
      showErrorPopup(ErrorMessages.INSUFFICIENT_PERMISSIONS);
      break;

    case 429:
      showErrorPopup(ErrorMessages.RATE_LIMITED);
      // Implement exponential backoff for rate limiting
      await implementExponentialBackoff();
      break;

    case 500:
    case 502:
    case 503:
    case 504:
      showErrorPopup(ErrorMessages.SERVICE_UNAVAILABLE);
      break;

    default:
      // Try to get error message from response
      try {
        const errorData = await response.json();
        const message = errorData.message || ErrorMessages.GENERIC_ERROR;
        showErrorPopup(message);
      } catch {
        showErrorPopup(ErrorMessages.GENERIC_ERROR);
      }
      break;
  }
}

/**
 * Handles network errors (fetch failures)
 */
export function handleNetworkError(): void {
  showErrorPopup(ErrorMessages.CONNECTION_FAILED);
}

/**
 * Implements exponential backoff for rate limiting (429 errors)
 * Waits increasing amounts of time between retries
 */
async function implementExponentialBackoff(): Promise<void> {
  // Start with 1 second delay, double each time (1s, 2s, 4s, 8s)
  const baseDelay = 1000;
  const retryCount = getRetryCount();
  const delay = Math.min(baseDelay * Math.pow(2, retryCount), 16000); // Max 16 seconds

  incrementRetryCount();

  return new Promise(resolve => {
    setTimeout(resolve, delay);
  });
}

/**
 * Gets current retry count from sessionStorage
 */
function getRetryCount(): number {
  const count = sessionStorage.getItem('trello_retry_count');
  return count ? parseInt(count, 10) : 0;
}

/**
 * Increments retry count in sessionStorage
 */
function incrementRetryCount(): void {
  const currentCount = getRetryCount();
  sessionStorage.setItem('trello_retry_count', (currentCount + 1).toString());
}

/**
 * Resets retry count (call on successful API response)
 */
export function resetRetryCount(): void {
  sessionStorage.removeItem('trello_retry_count');
}