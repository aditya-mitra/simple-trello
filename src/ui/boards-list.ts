import type { Board } from '../types/trello.js';
import { logEvent } from '../api/logger.js';

/**
 * Boards list component for displaying user boards in simple vertical list
 * Shows board names only with click navigation per requirements
 */
export class BoardsList {
  private container: HTMLElement;
  private boards: Board[] = [];

  constructor(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id '${containerId}' not found`);
    }
    this.container = container;

    logEvent('BoardsList initialized');
  }

  /**
   * Updates the displayed boards list
   */
  setBoards(boards: Board[]): void {
    this.boards = boards;
    this.render();
    logEvent('Boards list updated', { boardCount: boards.length });
  }

  /**
   * Shows loading state
   */
  setLoading(loading: boolean): void {
    if (loading) {
      this.container.innerHTML = `
        <div class="boards-loading">
          <div class="loading-spinner"></div>
          <p>Loading your boards...</p>
        </div>
      `;
    }
  }

  /**
   * Shows empty state when no boards are available
   */
  showEmptyState(): void {
    this.container.innerHTML = `
      <div class="boards-empty">
        <h3>No boards found</h3>
        <p>You don't have access to any Trello boards, or all your boards are archived.</p>
        <p>Visit <a href="https://trello.com" target="_blank">Trello.com</a> to create boards.</p>
      </div>
    `;
  }

  /**
   * Clears the boards list
   */
  clear(): void {
    this.boards = [];
    this.container.innerHTML = '';
  }

  private render(): void {
    if (this.boards.length === 0) {
      this.showEmptyState();
      return;
    }

    const boardsHtml = this.boards.map(board => this.renderBoard(board)).join('');

    this.container.innerHTML = `
      <div class="boards-list">
        <h2>Your Boards (${this.boards.length})</h2>
        <div class="boards-container">
          ${boardsHtml}
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  private renderBoard(board: Board): string {
    // Escape HTML in board name and description for safety
    const safeName = this.escapeHtml(board.name);
    const safeDesc = board.desc ? this.escapeHtml(board.desc) : '';

    return `
      <div class="board-item" data-board-id="${board.id}" data-board-url="${board.url}">
        <div class="board-content">
          <div class="board-name">${safeName}</div>
          ${safeDesc ? `<div class="board-description">${safeDesc}</div>` : ''}
        </div>
        <div class="board-actions">
          <span class="open-icon">→</span>
        </div>
      </div>
    `;
  }

  private attachEventListeners(): void {
    // Add click handlers to board items
    const boardItems = this.container.querySelectorAll('.board-item');

    boardItems.forEach(item => {
      const element = item as HTMLElement;
      const boardUrl = element.dataset.boardUrl;
      const boardId = element.dataset.boardId;

      if (boardUrl) {
        element.addEventListener('click', () => {
          this.handleBoardClick(boardId!, boardUrl);
        });

        // Add keyboard navigation
        element.setAttribute('tabindex', '0');
        element.addEventListener('keypress', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.handleBoardClick(boardId!, boardUrl);
          }
        });

        // Add hover effect
        element.addEventListener('mouseenter', () => {
          element.classList.add('hovered');
        });

        element.addEventListener('mouseleave', () => {
          element.classList.remove('hovered');
        });
      }
    });
  }

  private handleBoardClick(boardId: string, boardUrl: string): void {
    logEvent('Board clicked', { boardId, boardUrl });

    // Open Trello board in new tab/window
    window.open(boardUrl, '_blank', 'noopener,noreferrer');
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Gets the current boards count
   */
  getBoardsCount(): number {
    return this.boards.length;
  }

  /**
   * Finds a board by ID
   */
  findBoard(boardId: string): Board | undefined {
    return this.boards.find(board => board.id === boardId);
  }

  /**
   * Refreshes the display without changing data
   */
  refresh(): void {
    this.render();
  }
}