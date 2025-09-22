import { Board, Todo, TodoUpdate } from '@/lib/types/todo';

export class TrelloService {
  private static readonly API_BASE = 'https://api.trello.com/1';
  private static readonly API_KEY = process.env.TRELLO_API_KEY || 'test-key';

  static async getUserBoards(username: string): Promise<Board[]> {
    const url = `${this.API_BASE}/members/${username}/boards?key=${this.API_KEY}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('User not found');
        }
        if (response.status === 401) {
          throw new Error('Invalid API key');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const boards = await response.json();
      return boards as Board[];
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to fetch user boards');
    }
  }

  static async getBoardCards(boardId: string): Promise<Todo[]> {
    const url = `${this.API_BASE}/boards/${boardId}/cards?key=${this.API_KEY}&fields=all&checklists=all&members=true`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Board not found');
        }
        if (response.status === 401) {
          throw new Error('Invalid API key');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const cards = await response.json();
      return cards as Todo[];
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to fetch board cards');
    }
  }

  static async updateCard(cardId: string, updateData: TodoUpdate): Promise<Todo> {
    const url = `${this.API_BASE}/cards/${cardId}?key=${this.API_KEY}`;

    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error('Invalid request data');
        }
        if (response.status === 404) {
          throw new Error('Card not found');
        }
        if (response.status === 401) {
          throw new Error('Invalid API key');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const updatedCard = await response.json();
      return updatedCard as Todo;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update card');
    }
  }

  static async updateChecklistItem(
    cardId: string,
    checklistId: string,
    itemId: string,
    state: 'incomplete' | 'complete'
  ): Promise<void> {
    const url = `${this.API_BASE}/cards/${cardId}/checkItem/${itemId}?key=${this.API_KEY}`;

    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ state }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Checklist item not found');
        }
        if (response.status === 401) {
          throw new Error('Invalid API key');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update checklist item');
    }
  }
}

export const trelloService = TrelloService;