import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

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

describe('Todo Editing and Completion Integration', () => {
  const mockTodo = {
    id: 'card123',
    name: 'Editable Task',
    desc: 'This task can be edited and completed',
    due: '2024-01-20T10:00:00.000Z',
    dueComplete: false,
    closed: false,
    url: 'https://trello.com/c/card123',
    shortUrl: 'https://trello.com/c/card123',
    pos: 1024,
    labels: [],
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
            state: 'incomplete'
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
      subscribed: false,
      fogbugz: '',
      checkItems: 2,
      checkItemsChecked: 0,
      comments: 0,
      attachments: 0,
      description: true,
      due: '2024-01-20T10:00:00.000Z',
      dueComplete: false
    },
    idBoard: 'board123',
    idList: 'list123',
    dateLastActivity: '2024-01-15T12:00:00.000Z',
    shortLink: 'card123'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue('testuser');

    // Default mock for initial todos load
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        todos: [mockTodo],
        lastUpdated: new Date().toISOString()
      })
    } as Response);
  });

  it('should complete and uncomplete todos', async () => {
    // This test will fail until the TodoItem component is implemented
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    // Find completion checkbox/button
    const completeButton = screen.getByRole('button', { name: /mark as complete/i });

    // Mock successful update response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTodo,
        closed: true
      })
    } as Response);

    // Complete the todo
    fireEvent.click(completeButton);

    // Should show loading state
    expect(completeButton).toHaveAttribute('disabled');

    // Should make API call to update
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos/card123', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closed: true })
      });
    });

    // Should show as completed
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /mark as incomplete/i })).toBeInTheDocument();
    });
  });

  it('should edit todo name and description', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    // Find edit button
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);

    // Should show edit form
    const nameInput = screen.getByDisplayValue('Editable Task');
    const descInput = screen.getByDisplayValue('This task can be edited and completed');

    expect(nameInput).toBeInTheDocument();
    expect(descInput).toBeInTheDocument();

    // Edit the name and description
    fireEvent.change(nameInput, { target: { value: 'Updated Task Name' } });
    fireEvent.change(descInput, { target: { value: 'Updated description text' } });

    // Mock successful update response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTodo,
        name: 'Updated Task Name',
        desc: 'Updated description text'
      })
    } as Response);

    // Save changes
    const saveButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(saveButton);

    // Should make API call to update
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos/card123', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Updated Task Name',
          desc: 'Updated description text'
        })
      });
    });

    // Should show updated content
    await waitFor(() => {
      expect(screen.getByText('Updated Task Name')).toBeInTheDocument();
      expect(screen.getByText('Updated description text')).toBeInTheDocument();
    });
  });

  it('should toggle checklist items', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Subtask 1')).toBeInTheDocument();
    });

    // Find checklist item checkbox
    const checklistItem = screen.getByText('Subtask 1').closest('[data-testid="checklist-item"]');
    const checkbox = checklistItem?.querySelector('input[type="checkbox"]');

    expect(checkbox).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();

    // Mock successful checklist update
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true })
    } as Response);

    // Toggle checklist item
    if (checkbox) {
      fireEvent.click(checkbox);
    }

    // Should make API call to update checklist item
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos/card123/checklists/checklist123/items/item123', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: 'complete' })
      });
    });

    // Should update progress display
    await waitFor(() => {
      expect(screen.getByText('1/2 completed')).toBeInTheDocument();
    });
  });

  it('should handle due date updates', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    // Find due date toggle
    const dueDateButton = screen.getByRole('button', { name: /mark due date complete/i });

    // Mock successful due date update
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTodo,
        dueComplete: true
      })
    } as Response);

    fireEvent.click(dueDateButton);

    // Should make API call to update due date status
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos/card123', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dueComplete: true })
      });
    });

    // Should show due date as complete
    await waitFor(() => {
      expect(screen.getByText(/due date completed/i)).toBeInTheDocument();
    });
  });

  it('should archive todos', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    // Find archive button
    const archiveButton = screen.getByRole('button', { name: /archive/i });

    // Mock successful archive response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTodo,
        closed: true
      })
    } as Response);

    fireEvent.click(archiveButton);

    // Should make API call to archive
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/todos/card123', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closed: true })
      });
    });

    // Should remove from main view
    await waitFor(() => {
      expect(screen.queryByText('Editable Task')).not.toBeInTheDocument();
    });
  });

  it('should handle edit errors gracefully', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    const completeButton = screen.getByRole('button', { name: /mark as complete/i });

    // Mock API error
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      statusText: 'Bad Request'
    } as Response);

    fireEvent.click(completeButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/failed to update todo/i)).toBeInTheDocument();
    });

    // Should revert to original state
    expect(screen.getByRole('button', { name: /mark as complete/i })).toBeInTheDocument();
  });

  it('should synchronize changes with Trello', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText('Editable Task')).toBeInTheDocument();
    });

    const completeButton = screen.getByRole('button', { name: /mark as complete/i });

    // Mock successful sync
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTodo,
        closed: true,
        dateLastActivity: new Date().toISOString()
      })
    } as Response);

    fireEvent.click(completeButton);

    // Should update last activity timestamp
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled();
    });

    // Should maintain data consistency
    expect(screen.getByRole('button', { name: /mark as incomplete/i })).toBeInTheDocument();
  });
});