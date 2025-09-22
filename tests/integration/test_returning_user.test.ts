import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};
Object.defineProperty(global, 'localStorage', { value: mockLocalStorage });

// Mock fetch
const mockFetch = jest.fn() as jest.MockedFunction<typeof fetch>;
global.fetch = mockFetch;

describe('Returning User Experience Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue('returninguser'); // Stored username
  });

  it('should automatically load todos for returning user', async () => {
    // This test will fail until the main page component is implemented
    const { default: HomePage } = await import('@/app/page');

    const mockTodos = [
      {
        id: 'card123',
        name: 'Existing Task',
        desc: 'A task from your previous session',
        due: '2024-01-15T10:00:00.000Z',
        dueComplete: false,
        closed: false,
        url: 'https://trello.com/c/card123',
        shortUrl: 'https://trello.com/c/card123',
        pos: 1024,
        labels: [
          {
            id: 'label123',
            idBoard: 'board123',
            name: 'Important',
            color: 'yellow',
            uses: 3
          }
        ],
        checklists: [
          {
            id: 'checklist123',
            name: 'Subtasks',
            pos: 1024,
            checkItems: [
              {
                id: 'item123',
                name: 'Subtask 1',
                pos: 1024,
                state: 'complete'
              },
              {
                id: 'item124',
                name: 'Subtask 2',
                pos: 2048,
                state: 'incomplete'
              }
            ]
          }
        ],
        members: [],
        badges: {
          votes: 0,
          viewingMemberVoted: false,
          subscribed: true,
          fogbugz: '',
          checkItems: 2,
          checkItemsChecked: 1,
          comments: 2,
          attachments: 0,
          description: true,
          due: '2024-01-15T10:00:00.000Z',
          dueComplete: false
        },
        idBoard: 'board123',
        idList: 'list123',
        dateLastActivity: '2024-01-10T12:00:00.000Z',
        shortLink: 'card123'
      },
      {
        id: 'card124',
        name: 'Overdue Task',
        desc: null,
        due: '2023-12-01T09:00:00.000Z',
        dueComplete: false,
        closed: false,
        url: 'https://trello.com/c/card124',
        shortUrl: 'https://trello.com/c/card124',
        pos: 2048,
        labels: [
          {
            id: 'label124',
            idBoard: 'board123',
            name: 'Urgent',
            color: 'red',
            uses: 8
          }
        ],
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
          attachments: 1,
          description: false,
          due: '2023-12-01T09:00:00.000Z',
          dueComplete: false
        },
        idBoard: 'board123',
        idList: 'list123',
        dateLastActivity: '2023-12-01T09:00:00.000Z',
        shortLink: 'card124'
      }
    ];

    // Mock successful todos fetch
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        todos: mockTodos,
        lastUpdated: new Date().toISOString()
      })
    } as Response);

    render(<HomePage />);

    // Should NOT show username prompt
    expect(screen.queryByText(/enter your trello username/i)).not.toBeInTheDocument();

    // Should show loading initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Should automatically fetch todos
    await waitFor(() => {
      expect(screen.getByText('Existing Task')).toBeInTheDocument();
      expect(screen.getByText('Overdue Task')).toBeInTheDocument();
    });

    // Verify API call was made
    expect(mockFetch).toHaveBeenCalledWith('/api/todos');

    // Should display todo details correctly
    expect(screen.getByText('A task from your previous session')).toBeInTheDocument();

    // Should show due dates
    expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument();

    // Should highlight overdue items
    const overdueTask = screen.getByText('Overdue Task').closest('[data-testid="todo-item"]');
    expect(overdueTask).toHaveClass('overdue');

    // Should show labels
    expect(screen.getByText('Important')).toBeInTheDocument();
    expect(screen.getByText('Urgent')).toBeInTheDocument();

    // Should show checklist progress
    expect(screen.getByText('1/2 completed')).toBeInTheDocument();
  });

  it('should handle page refresh correctly', async () => {
    const { default: HomePage } = await import('@/app/page');

    // Mock API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        todos: [],
        lastUpdated: new Date().toISOString()
      })
    } as Response);

    const { rerender } = render(<HomePage />);

    // Simulate page refresh by re-rendering
    rerender(<HomePage />);

    // Should still automatically load todos
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos');
    });

    // Should check localStorage for username
    expect(mockLocalStorage.getItem).toHaveBeenCalledWith('trello-username');
  });

  it('should handle network errors gracefully', async () => {
    const { default: HomePage } = await import('@/app/page');

    // Mock network error
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(<HomePage />);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/failed to load todos/i)).toBeInTheDocument();
    });

    // Should provide retry option
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('should handle expired/invalid username', async () => {
    const { default: HomePage } = await import('@/app/page');

    // Mock 404 user not found
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    } as Response);

    render(<HomePage />);

    // Should show error and option to change username
    await waitFor(() => {
      expect(screen.getByText(/user not found/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /change username/i })).toBeInTheDocument();
    });
  });

  it('should maintain consistent todo display', async () => {
    const { default: HomePage } = await import('@/app/page');

    const consistentTodos = [
      {
        id: 'card123',
        name: 'Consistent Task',
        desc: 'This should look the same every time',
        due: '2024-01-20T15:30:00.000Z',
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
          due: '2024-01-20T15:30:00.000Z',
          dueComplete: false
        },
        idBoard: 'board123',
        idList: 'list123',
        dateLastActivity: '2024-01-15T12:00:00.000Z',
        shortLink: 'card123'
      }
    ];

    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        todos: consistentTodos,
        lastUpdated: new Date().toISOString()
      })
    } as Response);

    const { rerender } = render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Consistent Task')).toBeInTheDocument();
    });

    const initialSnapshot = screen.getByText('Consistent Task').closest('[data-testid="todo-item"]');

    // Re-render and verify consistency
    rerender(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Consistent Task')).toBeInTheDocument();
    });

    const secondSnapshot = screen.getByText('Consistent Task').closest('[data-testid="todo-item"]');

    // Should maintain same structure and styling
    expect(initialSnapshot?.innerHTML).toBe(secondSnapshot?.innerHTML);
  });
});