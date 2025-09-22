import { userService } from '@/lib/services/userService';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};

Object.defineProperty(global, 'localStorage', { value: mockLocalStorage });

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getStoredUsername', () => {
    it('should return stored username when exists', () => {
      mockLocalStorage.getItem.mockReturnValue('testuser');

      const username = userService.getStoredUsername();

      expect(username).toBe('testuser');
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('trello-username');
    });

    it('should return null when no username stored', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const username = userService.getStoredUsername();

      expect(username).toBeNull();
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('trello-username');
    });

    it('should trim stored username', () => {
      mockLocalStorage.getItem.mockReturnValue('  testuser  ');

      const username = userService.getStoredUsername();

      expect(username).toBe('testuser');
    });

    it('should handle localStorage errors', () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      const username = userService.getStoredUsername();

      expect(username).toBeNull();
    });
  });

  describe('setStoredUsername', () => {
    it('should store username when valid', () => {
      const result = userService.setStoredUsername('testuser');

      expect(result).toBe(true);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('trello-username', 'testuser');
    });

    it('should trim username before storing', () => {
      const result = userService.setStoredUsername('  testuser  ');

      expect(result).toBe(true);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('trello-username', 'testuser');
    });

    it('should throw error for empty username', () => {
      expect(() => userService.setStoredUsername('')).toThrow('Username is required');
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });

    it('should throw error for whitespace-only username', () => {
      expect(() => userService.setStoredUsername('   ')).toThrow('Username is required');
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });

    it('should throw error for overly long username', () => {
      const longUsername = 'a'.repeat(256);
      expect(() => userService.setStoredUsername(longUsername)).toThrow('Username must be 255 characters or less');
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });

    it('should handle localStorage errors', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      expect(() => userService.setStoredUsername('testuser')).toThrow();
    });
  });

  describe('clearStoredUsername', () => {
    it('should remove username from storage', () => {
      userService.clearStoredUsername();

      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('trello-username');
    });

    it('should handle localStorage errors gracefully', () => {
      mockLocalStorage.removeItem.mockImplementation(() => {
        throw new Error('localStorage not available');
      });

      // Should not throw
      expect(() => userService.clearStoredUsername()).not.toThrow();
    });
  });

  describe('createUser', () => {
    it('should create user with valid username', () => {
      const user = userService.createUser('testuser');

      expect(user).toEqual({
        username: 'testuser'
      });
    });

    it('should trim username when creating user', () => {
      const user = userService.createUser('  testuser  ');

      expect(user).toEqual({
        username: 'testuser'
      });
    });

    it('should throw error for invalid username', () => {
      expect(() => userService.createUser('')).toThrow('Username is required');
    });
  });
});