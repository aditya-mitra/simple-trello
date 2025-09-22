import { User, validateUsername } from '@/lib/types/user';

const STORAGE_KEY = 'trello-username';

export class UserService {
  static getStoredUsername(): string | null {
    try {
      if (typeof window === 'undefined') {
        return null;
      }
      const stored = localStorage.getItem(STORAGE_KEY);
      // Return trimmed value to handle any stored whitespace
      return stored?.trim() || null;
    } catch (error) {
      console.error('Failed to access localStorage:', error);
      return null;
    }
  }

  static setStoredUsername(username: string): boolean {
    try {
      if (typeof window === 'undefined') {
        return false;
      }

      const validation = validateUsername(username);
      if (validation) {
        throw new Error(validation.message);
      }

      const trimmed = username.trim();
      localStorage.setItem(STORAGE_KEY, trimmed);
      return true;
    } catch (error) {
      console.error('Failed to store username:', error);
      throw error;
    }
  }

  static clearStoredUsername(): void {
    try {
      if (typeof window === 'undefined') {
        return;
      }
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear stored username:', error);
    }
  }

  static createUser(username: string): User {
    const validation = validateUsername(username);
    if (validation) {
      throw new Error(validation.message);
    }

    return {
      username: username.trim(),
    };
  }
}

export const userService = UserService;