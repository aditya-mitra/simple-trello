import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// Mock fetch for contract tests
const mockFetch = jest.fn() as jest.MockedFunction<typeof fetch>;
global.fetch = mockFetch;

describe('Trello API Boards Contract', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  it('should fetch user boards with correct API structure', async () => {
    // This test will fail until trelloService is implemented
    const { trelloService } = await import('@/lib/services/trelloService');

    // Mock successful response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ([
        {
          id: 'board123',
          name: 'Test Board',
          desc: 'Test board description',
          closed: false,
          url: 'https://trello.com/b/board123/test-board',
          shortUrl: 'https://trello.com/b/board123'
        }
      ])
    } as Response);

    const boards = await trelloService.getUserBoards('testuser');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.trello.com/1/members/testuser/boards?key=test-key',
      expect.any(Object)
    );

    expect(boards).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          closed: expect.any(Boolean),
          url: expect.any(String)
        })
      ])
    );
  });

  it('should handle 404 user not found', async () => {
    const { trelloService } = await import('@/lib/services/trelloService');

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    } as Response);

    await expect(trelloService.getUserBoards('nonexistentuser'))
      .rejects.toThrow('User not found');
  });

  it('should handle 401 invalid API key', async () => {
    const { trelloService } = await import('@/lib/services/trelloService');

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized'
    } as Response);

    await expect(trelloService.getUserBoards('testuser'))
      .rejects.toThrow('Invalid API key');
  });
});