import { trelloService } from '@/lib/services/trelloService';

// Mock fetch
const mockFetch = jest.fn() as jest.MockedFunction<typeof fetch>;
global.fetch = mockFetch;

describe('TrelloService', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('getUserBoards', () => {
    it('should fetch user boards successfully', async () => {
      const mockBoards = [
        {
          id: 'board123',
          name: 'Test Board',
          desc: 'Test board description',
          closed: false,
          url: 'https://trello.com/b/board123/test-board',
          shortUrl: 'https://trello.com/b/board123'
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBoards
      } as Response);

      const boards = await trelloService.getUserBoards('testuser');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.trello.com/1/members/testuser/boards?key=test-key'
      );
      expect(boards).toEqual(mockBoards);
    });

    it('should handle 404 user not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response);

      await expect(trelloService.getUserBoards('nonexistentuser'))
        .rejects.toThrow('User not found');
    });

    it('should handle 401 invalid API key', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      } as Response);

      await expect(trelloService.getUserBoards('testuser'))
        .rejects.toThrow('Invalid API key');
    });

    it('should handle other HTTP errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response);

      await expect(trelloService.getUserBoards('testuser'))
        .rejects.toThrow('HTTP 500: Internal Server Error');
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(trelloService.getUserBoards('testuser'))
        .rejects.toThrow('Network error');
    });
  });

  describe('getBoardCards', () => {
    it('should fetch board cards successfully', async () => {
      const mockCards = [
        {
          id: 'card123',
          name: 'Test Card',
          desc: 'Test card description',
          due: '2024-01-01T12:00:00.000Z',
          dueComplete: false,
          closed: false,
          url: 'https://trello.com/c/card123/test-card',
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

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockCards
      } as Response);

      const cards = await trelloService.getBoardCards('board123');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.trello.com/1/boards/board123/cards?key=test-key&fields=all&checklists=all&members=true'
      );
      expect(cards).toEqual(mockCards);
    });

    it('should handle 404 board not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response);

      await expect(trelloService.getBoardCards('nonexistentboard'))
        .rejects.toThrow('Board not found');
    });

    it('should handle 401 invalid API key', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      } as Response);

      await expect(trelloService.getBoardCards('board123'))
        .rejects.toThrow('Invalid API key');
    });
  });

  describe('updateCard', () => {
    it('should update card successfully', async () => {
      const updateData = {
        name: 'Updated Card Name',
        desc: 'Updated description',
        dueComplete: true
      };

      const mockUpdatedCard = {
        id: 'card123',
        name: 'Updated Card Name',
        desc: 'Updated description',
        due: '2024-01-01T12:00:00.000Z',
        dueComplete: true,
        closed: false,
        url: 'https://trello.com/c/card123/updated-card-name',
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
          dueComplete: true
        },
        idBoard: 'board123',
        idList: 'list123',
        dateLastActivity: '2024-01-01T12:00:00.000Z',
        shortLink: 'card123'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockUpdatedCard
      } as Response);

      const updatedCard = await trelloService.updateCard('card123', updateData);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.trello.com/1/cards/card123?key=test-key',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updateData)
        }
      );
      expect(updatedCard).toEqual(mockUpdatedCard);
    });

    it('should handle 400 invalid request data', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request'
      } as Response);

      await expect(trelloService.updateCard('card123', { name: '' }))
        .rejects.toThrow('Invalid request data');
    });

    it('should handle 404 card not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response);

      await expect(trelloService.updateCard('nonexistentcard', { name: 'Test' }))
        .rejects.toThrow('Card not found');
    });

    it('should handle 401 invalid API key', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      } as Response);

      await expect(trelloService.updateCard('card123', { name: 'Test' }))
        .rejects.toThrow('Invalid API key');
    });
  });

  describe('updateChecklistItem', () => {
    it('should update checklist item successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      } as Response);

      await trelloService.updateChecklistItem('card123', 'checklist123', 'item123', 'complete');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.trello.com/1/cards/card123/checkItem/item123?key=test-key',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ state: 'complete' })
        }
      );
    });

    it('should handle 404 checklist item not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      } as Response);

      await expect(trelloService.updateChecklistItem('card123', 'checklist123', 'nonexistentitem', 'complete'))
        .rejects.toThrow('Checklist item not found');
    });

    it('should handle 401 invalid API key', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized'
      } as Response);

      await expect(trelloService.updateChecklistItem('card123', 'checklist123', 'item123', 'complete'))
        .rejects.toThrow('Invalid API key');
    });
  });
});