import { BoardSelection } from '../models/board-selection.js';
import { TodoItem } from '../models/todo-item.js';

/**
 * Storage schema for localStorage keys
 */
interface StorageSchema {
  'trello-api-key': string;
  'trello-token': string;
  'selected-board': BoardSelection;
  'cached-tasks': TodoItem[];
  'last-sync': string;
}

/**
 * StorageService for localStorage operations
 */
export class StorageService {

  /**
   * Store API credentials securely
   */
  setApiCredentials(apiKey: string, token: string): void {
    localStorage.setItem('trello-api-key', apiKey);
    localStorage.setItem('trello-token', token);
  }

  /**
   * Retrieve API credentials
   */
  getApiCredentials(): { apiKey: string | null; token: string | null } {
    return {
      apiKey: localStorage.getItem('trello-api-key'),
      token: localStorage.getItem('trello-token')
    };
  }

  /**
   * Check if API credentials exist
   */
  hasApiCredentials(): boolean {
    const { apiKey, token } = this.getApiCredentials();
    return Boolean(apiKey && token);
  }

  /**
   * Clear API credentials
   */
  clearApiCredentials(): void {
    localStorage.removeItem('trello-api-key');
    localStorage.removeItem('trello-token');
  }

  /**
   * Store selected board
   */
  setSelectedBoard(board: BoardSelection): void {
    localStorage.setItem('selected-board', JSON.stringify(board));
  }

  /**
   * Retrieve selected board
   */
  getSelectedBoard(): BoardSelection | null {
    const boardData = localStorage.getItem('selected-board');
    if (!boardData) return null;

    try {
      const board = JSON.parse(boardData);
      // Convert selectedAt back to Date object
      board.selectedAt = new Date(board.selectedAt);
      return board;
    } catch (error) {
      console.error('Error parsing selected board from localStorage:', error);
      return null;
    }
  }

  /**
   * Clear selected board
   */
  clearSelectedBoard(): void {
    localStorage.removeItem('selected-board');
  }

  /**
   * Store cached tasks
   */
  setCachedTasks(tasks: TodoItem[]): void {
    // Convert Date objects to strings for JSON serialization
    const serializedTasks = tasks.map(task => ({
      ...task,
      lastUpdated: task.lastUpdated.toISOString()
    }));

    localStorage.setItem('cached-tasks', JSON.stringify(serializedTasks));
    localStorage.setItem('last-sync', new Date().toISOString());
  }

  /**
   * Retrieve cached tasks
   */
  getCachedTasks(): TodoItem[] {
    const tasksData = localStorage.getItem('cached-tasks');
    if (!tasksData) return [];

    try {
      const tasks = JSON.parse(tasksData);
      // Convert lastUpdated back to Date objects
      return tasks.map((task: any) => ({
        ...task,
        lastUpdated: new Date(task.lastUpdated)
      }));
    } catch (error) {
      console.error('Error parsing cached tasks from localStorage:', error);
      return [];
    }
  }

  /**
   * Get last sync timestamp
   */
  getLastSyncTime(): Date | null {
    const lastSync = localStorage.getItem('last-sync');
    if (!lastSync) return null;

    try {
      return new Date(lastSync);
    } catch (error) {
      console.error('Error parsing last sync time:', error);
      return null;
    }
  }

  /**
   * Check if cached data is stale (older than specified minutes)
   */
  isCacheStale(maxAgeMinutes: number = 5): boolean {
    const lastSync = this.getLastSyncTime();
    if (!lastSync) return true;

    const now = new Date();
    const ageInMilliseconds = now.getTime() - lastSync.getTime();
    const ageInMinutes = ageInMilliseconds / (1000 * 60);

    return ageInMinutes > maxAgeMinutes;
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    localStorage.removeItem('cached-tasks');
    localStorage.removeItem('last-sync');
  }

  /**
   * Clear all application data
   */
  clearAll(): void {
    this.clearApiCredentials();
    this.clearSelectedBoard();
    this.clearCache();
  }

  /**
   * Get storage usage information
   */
  getStorageInfo(): { used: number; available: number } {
    let used = 0;

    // Calculate used storage
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length;
      }
    }

    // Estimate available storage (5MB typical limit)
    const estimated5MB = 5 * 1024 * 1024;

    return {
      used: used,
      available: estimated5MB - used
    };
  }

  /**
   * Check if storage is getting full
   */
  isStorageNearLimit(warningThreshold: number = 0.8): boolean {
    const info = this.getStorageInfo();
    const usageRatio = info.used / (info.used + info.available);
    return usageRatio > warningThreshold;
  }
}