import { todoService } from '@/lib/services/todoService';
import { trelloService } from '@/lib/services/trelloService';
import { userService } from '@/lib/services/userService';

// Mock dependencies
jest.mock('@/lib/services/trelloService');
jest.mock('@/lib/services/userService');

const mockTrelloService = trelloService as jest.Mocked<typeof trelloService>;
const mockUserService = userService as jest.Mocked<typeof userService>;

describe('TodoService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTodosForUser', () => {
    it('should get todos for user successfully', async () => {
      const mockTodos = [
        {
          id: 'card123',
          name: 'Test Todo',
          desc: 'Test description',
          due: '2024-01-01T12:00:00.000Z',
          dueComplete: false,
          closed: false,
          url: 'https://trello.com/c/card123',
          shortUrl: 'https://trello.com/c/card123',
          pos: 1024,
          labels: [],
          checklists: [],
          members: [],
          badges: {
            votes: 0,
            viewingMemberVoted: false,
            subscribed: false,
            fogbugz: '',
            checkItems: 0,
            checkItemsChecked: 0,
            comments: 0,
            attachments: 0,
            description: true,
            due: '2024-01-01T12:00:00.000Z',
            dueComplete: false
          },
          idBoard: 'board123',
          idList: 'list123',
          dateLastActivity: '2024-01-01T12:00:00.000Z',
          shortLink: 'card123'
        }
      ];

      mockUserService.getStoredUsername.mockReturnValue('testuser');
      mockTrelloService.getBoardCards.mockResolvedValue(mockTodos);

      const result = await todoService.getTodosForUser();

      expect(mockUserService.getStoredUsername).toHaveBeenCalled();
      expect(mockTrelloService.getBoardCards).toHaveBeenCalledWith('hardcoded_board_id_here');
      expect(result).toEqual({
        todos: mockTodos,
        lastUpdated: expect.any(String)
      });
    });

    it('should filter out archived todos', async () => {
      const mockTodos = [
        {
          id: 'card123',
          name: 'Active Todo',
          closed: false
        },
        {
          id: 'card124',
          name: 'Archived Todo',
          closed: true
        }
      ];

      mockUserService.getStoredUsername.mockReturnValue('testuser');
      mockTrelloService.getBoardCards.mockResolvedValue(mockTodos as any);

      const result = await todoService.getTodosForUser();

      expect(result.todos).toHaveLength(1);
      expect(result.todos[0].name).toBe('Active Todo');
    });

    it('should throw error when no username stored', async () => {
      mockUserService.getStoredUsername.mockReturnValue(null);

      await expect(todoService.getTodosForUser()).rejects.toThrow('No username stored');
    });

    it('should handle trello service errors', async () => {
      mockUserService.getStoredUsername.mockReturnValue('testuser');
      mockTrelloService.getBoardCards.mockRejectedValue(new Error('Board not found'));

      await expect(todoService.getTodosForUser()).rejects.toThrow('Board not found - please check your Trello board configuration');
    });
  });

  describe('updateTodo', () => {
    it('should update todo successfully', async () => {
      const updateData = { name: 'Updated Name' };
      const mockUpdatedTodo = {
        id: 'card123',
        name: 'Updated Name',
        closed: false
      };

      mockTrelloService.updateCard.mockResolvedValue(mockUpdatedTodo as any);

      const result = await todoService.updateTodo('card123', updateData);

      expect(mockTrelloService.updateCard).toHaveBeenCalledWith('card123', updateData);
      expect(result).toBe(mockUpdatedTodo);
    });

    it('should handle update errors', async () => {
      mockTrelloService.updateCard.mockRejectedValue(new Error('Card not found'));

      await expect(todoService.updateTodo('card123', {})).rejects.toThrow('Card not found');
    });
  });

  describe('toggleChecklistItem', () => {
    it('should toggle incomplete to complete', async () => {
      mockTrelloService.updateChecklistItem.mockResolvedValue();

      await todoService.toggleChecklistItem('card123', 'checklist123', 'item123', 'incomplete');

      expect(mockTrelloService.updateChecklistItem).toHaveBeenCalledWith(
        'card123',
        'checklist123',
        'item123',
        'complete'
      );
    });

    it('should toggle complete to incomplete', async () => {
      mockTrelloService.updateChecklistItem.mockResolvedValue();

      await todoService.toggleChecklistItem('card123', 'checklist123', 'item123', 'complete');

      expect(mockTrelloService.updateChecklistItem).toHaveBeenCalledWith(
        'card123',
        'checklist123',
        'item123',
        'incomplete'
      );
    });

    it('should handle toggle errors', async () => {
      mockTrelloService.updateChecklistItem.mockRejectedValue(new Error('Item not found'));

      await expect(todoService.toggleChecklistItem('card123', 'checklist123', 'item123', 'complete'))
        .rejects.toThrow('Item not found');
    });
  });

  describe('isOverdue', () => {
    beforeAll(() => {
      // Mock current date to January 15, 2024
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-01-15T12:00:00.000Z'));
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('should return true for overdue todo', () => {
      const todo = {
        due: '2024-01-10T12:00:00.000Z',
        dueComplete: false
      };

      const result = todoService.isOverdue(todo as any);

      expect(result).toBe(true);
    });

    it('should return false for future due date', () => {
      const todo = {
        due: '2024-01-20T12:00:00.000Z',
        dueComplete: false
      };

      const result = todoService.isOverdue(todo as any);

      expect(result).toBe(false);
    });

    it('should return false when no due date', () => {
      const todo = {
        due: null,
        dueComplete: false
      };

      const result = todoService.isOverdue(todo as any);

      expect(result).toBe(false);
    });

    it('should return false when due date is complete', () => {
      const todo = {
        due: '2024-01-10T12:00:00.000Z',
        dueComplete: true
      };

      const result = todoService.isOverdue(todo as any);

      expect(result).toBe(false);
    });
  });

  describe('getChecklistProgress', () => {
    it('should calculate progress correctly', () => {
      const todo = {
        checklists: [
          {
            checkItems: [
              { state: 'complete' },
              { state: 'incomplete' },
              { state: 'complete' }
            ]
          },
          {
            checkItems: [
              { state: 'incomplete' },
              { state: 'incomplete' }
            ]
          }
        ]
      };

      const result = todoService.getChecklistProgress(todo as any);

      expect(result).toEqual({
        completed: 2,
        total: 5
      });
    });

    it('should handle empty checklists', () => {
      const todo = {
        checklists: []
      };

      const result = todoService.getChecklistProgress(todo as any);

      expect(result).toEqual({
        completed: 0,
        total: 0
      });
    });
  });

  describe('formatDueDate', () => {
    it('should format date correctly', () => {
      const dateString = '2024-01-15T14:30:00.000Z';

      const result = todoService.formatDueDate(dateString);

      expect(result).toBe('Jan 15, 2024');
    });
  });
});