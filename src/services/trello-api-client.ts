import { TodoItem } from '../models/todo-item.js';
import { BoardSelection } from '../models/board-selection.js';
import { TaskStatus } from '../models/task-status.js';

/**
 * Trello API configuration interface
 */
export interface TrelloConfig {
  baseUrl: string;
  apiKey: string;
  token: string;
}

/**
 * Trello Board API response interface
 */
interface TrelloBoardResponse {
  id: string;
  name: string;
}

/**
 * Trello Card API response interface
 */
interface TrelloCardResponse {
  id: string;
  name: string;
  list: {
    id: string;
    name: string;
  };
  closed: boolean;
}

/**
 * Trello List API response interface
 */
interface TrelloListResponse {
  id: string;
  name: string;
  pos: number;
}

/**
 * TrelloApiClient service for interacting with Trello REST API
 */
export class TrelloApiClient {
  private config: TrelloConfig;

  constructor(config: TrelloConfig) {
    this.config = config;
  }

  /**
   * Get user's accessible Trello boards
   */
  async getUserBoards(): Promise<BoardSelection[]> {
    const url = `${this.config.baseUrl}/1/members/me/boards?key=${this.config.apiKey}&token=${this.config.token}&fields=id,name`;

    const response = await this.makeRequest(url);
    const boards: TrelloBoardResponse[] = await response.json();

    return boards.map(board => ({
      boardId: board.id,
      boardName: board.name,
      selectedAt: new Date(),
      taskCount: 0 // Will be updated when tasks are loaded
    }));
  }

  /**
   * Get cards from a specific board
   */
  async getBoardCards(boardId: string, limit: number = 50): Promise<TodoItem[]> {
    const url = `${this.config.baseUrl}/1/boards/${boardId}/cards?key=${this.config.apiKey}&token=${this.config.token}&fields=id,name,list,closed&limit=${limit}`;

    const response = await this.makeRequest(url);
    const cards: TrelloCardResponse[] = await response.json();

    // Filter out closed/archived cards
    const activeCards = cards.filter(card => !card.closed);

    return activeCards.map(card => ({
      id: card.id,
      name: card.name,
      status: card.list.name,
      completed: this.isCompletedStatus(card.list.name),
      boardId: boardId,
      lastUpdated: new Date(),
      listId: card.list.id
    }));
  }

  /**
   * Get lists from a specific board
   */
  async getBoardLists(boardId: string): Promise<TaskStatus[]> {
    const url = `${this.config.baseUrl}/1/boards/${boardId}/lists?key=${this.config.apiKey}&token=${this.config.token}&fields=id,name,pos`;

    const response = await this.makeRequest(url);
    const lists: TrelloListResponse[] = await response.json();

    return lists.map(list => ({
      listId: list.id,
      name: list.name,
      position: list.pos,
      isCompleted: this.isCompletedStatus(list.name)
    }));
  }

  /**
   * Update a card's list (move between lists)
   */
  async updateCardList(cardId: string, listId: string): Promise<TodoItem> {
    const url = `${this.config.baseUrl}/1/cards/${cardId}?key=${this.config.apiKey}&token=${this.config.token}`;

    const response = await this.makeRequest(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        idList: listId
      })
    });

    const card: TrelloCardResponse = await response.json();

    return {
      id: card.id,
      name: card.name,
      status: card.list.name,
      completed: this.isCompletedStatus(card.list.name),
      boardId: '', // Will be set by caller
      lastUpdated: new Date(),
      listId: card.list.id
    };
  }

  /**
   * Make HTTP request with error handling
   */
  private async makeRequest(url: string, options?: RequestInit): Promise<Response> {
    const requestOptions: RequestInit = {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options?.headers,
      },
    };

    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Invalid API credentials. Please check your API key and token.');
      } else if (response.status === 403) {
        throw new Error('Access denied. You may not have permission to access this resource.');
      } else if (response.status === 404) {
        throw new Error('Resource not found. The board or card may have been deleted.');
      } else if (response.status === 429) {
        throw new Error('API rate limit exceeded. Please wait and try again.');
      } else {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }
    }

    return response;
  }

  /**
   * Determine if a list name represents a completed status
   * This is a simple heuristic - could be made configurable
   */
  private isCompletedStatus(listName: string): boolean {
    const completedKeywords = ['done', 'complete', 'completed', 'finished', 'closed'];
    const lowerName = listName.toLowerCase();
    return completedKeywords.some(keyword => lowerName.includes(keyword));
  }
}