import type { Board } from '../types/trello.js';
import type { ApiCredentials } from '../types/auth.js';
import { CredentialValidation } from '../types/auth.js';
import { logApiRequest, logApiResponse } from './logger.js';
import { handleApiError } from './error-handler.js';

/**
 * Trello API service for fetching user boards
 */
export class TrelloApiService {
  private static readonly BASE_URL = 'https://api.trello.com/1';
  private static readonly BOARDS_ENDPOINT = '/members/me/boards';

  /**
   * Fetches all boards for the authenticated user
   */
  async fetchBoards(credentials: ApiCredentials): Promise<Board[]> {
    // Validate credentials before making request
    if (!CredentialValidation.areValidCredentials(credentials)) {
      throw new Error('Invalid credentials format');
    }

    const url = this.buildBoardsUrl(credentials);
    const startTime = Date.now();

    // Log request per constitutional requirement
    logApiRequest('GET', url, new Date());

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      const responseTime = Date.now() - startTime;
      logApiResponse(response.status, responseTime, new Date());

      if (!response.ok) {
        await handleApiError(response);
        throw new Error(`HTTP ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!this.validateBoardResponse(data)) {
        throw new Error('Invalid board data format');
      }

      // Filter out closed boards and sort alphabetically
      return data
        .filter(board => !board.closed)
        .sort((a, b) => a.name.localeCompare(b.name));

    } catch (error) {
      const responseTime = Date.now() - startTime;
      logApiResponse(0, responseTime, new Date());
      throw error;
    }
  }

  /**
   * Builds the boards API URL with credentials
   */
  private buildBoardsUrl(credentials: ApiCredentials): string {
    const params = new URLSearchParams({
      key: credentials.apiKey,
      token: credentials.token,
      fields: 'id,name,url,desc,closed'
    });

    return `${TrelloApiService.BASE_URL}${TrelloApiService.BOARDS_ENDPOINT}?${params}`;
  }

  /**
   * Validates API response data format
   */
  private validateBoardResponse(data: unknown): data is Board[] {
    return Array.isArray(data) &&
           data.every(board =>
             typeof board === 'object' &&
             board !== null &&
             typeof board.id === 'string' &&
             typeof board.name === 'string' &&
             typeof board.url === 'string' &&
             typeof board.closed === 'boolean'
           );
  }
}

/**
 * Singleton instance for API service
 */
export const trelloApi = new TrelloApiService();