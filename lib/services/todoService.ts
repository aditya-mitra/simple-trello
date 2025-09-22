import { Todo, TodoUpdate } from '@/lib/types/todo';
import { trelloService } from './trelloService';
import { userService } from './userService';

const BOARD_ID = process.env.TRELLO_BOARD_ID || 'hardcoded_board_id_here';

export class TodoService {
  static async getTodosForUser(): Promise<{ todos: Todo[]; lastUpdated: string }> {
    const username = userService.getStoredUsername();
    if (!username) {
      throw new Error('No username stored');
    }

    try {
      // For now, we use the hardcoded board ID
      // In a real implementation, we might first get user boards and select one
      const todos = await trelloService.getBoardCards(BOARD_ID);

      // Filter out archived todos for main view
      const activeTodos = todos.filter(todo => !todo.closed);

      return {
        todos: activeTodos,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to fetch todos for user:', username, error);

      if (error instanceof Error) {
        // Enhanced error handling with more context
        if (error.message.includes('Board not found')) {
          throw new Error('Board not found - please check your Trello board configuration');
        }
        if (error.message.includes('User not found')) {
          throw new Error('User not found - please check your Trello username');
        }
        if (error.message.includes('Invalid API key')) {
          throw new Error('Invalid Trello API key - please contact support');
        }
        throw error;
      }
      throw new Error('Failed to fetch todos - please try again later');
    }
  }

  static async updateTodo(todoId: string, updateData: TodoUpdate): Promise<Todo> {
    try {
      const updatedTodo = await trelloService.updateCard(todoId, updateData);
      return updatedTodo;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update todo');
    }
  }

  static async toggleChecklistItem(
    todoId: string,
    checklistId: string,
    itemId: string,
    currentState: 'incomplete' | 'complete'
  ): Promise<void> {
    const newState = currentState === 'complete' ? 'incomplete' : 'complete';

    try {
      await trelloService.updateChecklistItem(todoId, checklistId, itemId, newState);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to toggle checklist item');
    }
  }

  static isOverdue(todo: Todo): boolean {
    if (!todo.due || todo.dueComplete) {
      return false;
    }

    const dueDate = new Date(todo.due);
    const now = new Date();

    return dueDate < now;
  }

  static getChecklistProgress(todo: Todo): { completed: number; total: number } {
    let completed = 0;
    let total = 0;

    todo.checklists.forEach(checklist => {
      checklist.checkItems.forEach(item => {
        total++;
        if (item.state === 'complete') {
          completed++;
        }
      });
    });

    return { completed, total };
  }

  static formatDueDate(dueDate: string): string {
    const date = new Date(dueDate);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}

export const todoService = TodoService;