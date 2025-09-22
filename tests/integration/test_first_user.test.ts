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

describe('First-Time User Experience Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null); // No stored username
  });

  it('should guide first-time user through complete flow', async () => {
    // This test will fail until the main page component is implemented
    const { default: HomePage } = await import('@/app/page');

    // Mock API responses
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      } as Response) // Username storage
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          todos: [
            {
              id: 'card123',
              name: 'Welcome Task',
              desc: 'Your first todo from Trello',
              due: null,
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
                due: null,
                dueComplete: false
              },
              idBoard: 'board123',
              idList: 'list123',
              dateLastActivity: '2024-01-01T12:00:00.000Z',
              shortLink: 'card123'
            }
          ],
          lastUpdated: new Date().toISOString()
        })
      } as Response); // Todos fetch

    render(<HomePage />);

    // Step 1: Should show username prompt
    expect(screen.getByText(/enter your trello username/i)).toBeInTheDocument();

    const usernameInput = screen.getByPlaceholderText(/trello username/i);
    const submitButton = screen.getByRole('button', { name: /get my todos/i });

    expect(usernameInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();

    // Step 2: Enter username and submit
    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.click(submitButton);

    // Step 3: Should show loading indicator
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Step 4: Should display todos after loading
    await waitFor(() => {
      expect(screen.getByText('Welcome Task')).toBeInTheDocument();
    });

    // Step 5: Verify username was stored
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('trello-username', 'testuser');

    // Step 6: Verify API calls were made correctly
    expect(mockFetch).toHaveBeenCalledWith('/api/user/username', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testuser' })
    });

    expect(mockFetch).toHaveBeenCalledWith('/api/todos');
  });

  it('should handle username validation errors', async () => {
    const { default: HomePage } = await import('@/app/page');

    render(<HomePage />);

    const usernameInput = screen.getByPlaceholderText(/trello username/i);
    const submitButton = screen.getByRole('button', { name: /get my todos/i });

    // Try to submit empty username
    fireEvent.click(submitButton);

    // Should show validation error
    await waitFor(() => {
      expect(screen.getByText(/username is required/i)).toBeInTheDocument();
    });

    // Try to submit whitespace-only username
    fireEvent.change(usernameInput, { target: { value: '   ' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/username is required/i)).toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    const { default: HomePage } = await import('@/app/page');

    // Mock API error response
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    } as Response);

    render(<HomePage />);

    const usernameInput = screen.getByPlaceholderText(/trello username/i);
    const submitButton = screen.getByRole('button', { name: /get my todos/i });

    fireEvent.change(usernameInput, { target: { value: 'nonexistentuser' } });
    fireEvent.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/user not found/i)).toBeInTheDocument();
    });

    // Should allow retry
    expect(usernameInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();
  });

  it('should meet mobile-first accessibility requirements', async () => {
    const { default: HomePage } = await import('@/app/page');

    const { container } = render(<HomePage />);

    // Check semantic HTML structure
    expect(container.querySelector('main')).toBeInTheDocument();

    // Check form accessibility
    const usernameInput = screen.getByPlaceholderText(/trello username/i);
    expect(usernameInput).toHaveAttribute('type', 'text');
    expect(usernameInput).toHaveAttribute('required');

    const submitButton = screen.getByRole('button', { name: /get my todos/i });

    // Check touch target size (minimum 44px)
    const buttonStyles = window.getComputedStyle(submitButton);
    const buttonHeight = parseInt(buttonStyles.minHeight || buttonStyles.height);
    expect(buttonHeight).toBeGreaterThanOrEqual(44);

    // Check keyboard navigation
    usernameInput.focus();
    expect(document.activeElement).toBe(usernameInput);

    // Tab to submit button
    fireEvent.keyDown(usernameInput, { key: 'Tab' });
    expect(document.activeElement).toBe(submitButton);
  });
});