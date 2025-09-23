/**
 * API request logging functionality
 * Per constitutional requirement: All requests must be logged with timestamp, method, URL, status, response time
 */

/**
 * Logs API request details to console
 * Never logs sensitive data (API keys, tokens)
 */
export function logApiRequest(method: string, url: string, timestamp: Date): void {
  // Remove sensitive parameters from URL for logging
  const sanitizedUrl = sanitizeUrlForLogging(url);

  console.log(`[${timestamp.toISOString()}] API Request: ${method} ${sanitizedUrl}`);
}

/**
 * Logs API response details to console
 */
export function logApiResponse(status: number, responseTime: number, timestamp: Date): void {
  const statusText = status === 0 ? 'ERROR' : status.toString();
  console.log(`[${timestamp.toISOString()}] API Response: ${statusText} (${responseTime}ms)`);
}

/**
 * Sanitizes URL by removing sensitive parameters for safe logging
 */
function sanitizeUrlForLogging(url: string): string {
  try {
    const urlObj = new URL(url);

    // Remove sensitive parameters
    if (urlObj.searchParams.has('key')) {
      urlObj.searchParams.set('key', '[API_KEY]');
    }
    if (urlObj.searchParams.has('token')) {
      urlObj.searchParams.set('token', '[TOKEN]');
    }

    return urlObj.toString();
  } catch {
    // If URL parsing fails, return a generic placeholder
    return '[API_URL_WITH_CREDENTIALS]';
  }
}

/**
 * Logs general application events (non-API)
 */
export function logEvent(event: string, details?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[${timestamp}] Event: ${event}${detailsStr}`);
}