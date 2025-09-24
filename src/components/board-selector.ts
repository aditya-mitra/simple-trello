import { BoardSelection } from '../models/board-selection.js';

/**
 * BoardSelectorComponent for board selection interface
 */
export class BoardSelectorComponent {
  public onBoardSelected: (board: BoardSelection) => void = () => {};

  private boards: BoardSelection[] = [];
  private selectedBoard: BoardSelection | null = null;

  private elements = {
    boardSelect: document.getElementById('board-select') as HTMLSelectElement,
    boardSelectorSection: document.getElementById('board-selector-section')!
  };

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    this.elements.boardSelect.addEventListener('change', () => {
      this.handleBoardSelection();
    });
  }

  /**
   * Set available boards
   */
  public setBoards(boards: BoardSelection[]): void {
    this.boards = boards;
    this.renderBoardOptions();
  }

  /**
   * Set the currently selected board
   */
  public setSelectedBoard(board: BoardSelection): void {
    this.selectedBoard = board;
    this.elements.boardSelect.value = board.boardId;
  }

  /**
   * Handle board selection change
   */
  private handleBoardSelection(): void {
    const selectedBoardId = this.elements.boardSelect.value;

    if (!selectedBoardId) {
      return;
    }

    const board = this.boards.find(b => b.boardId === selectedBoardId);
    if (board) {
      this.selectedBoard = board;
      this.onBoardSelected(board);
    }
  }

  /**
   * Render board options in the select element
   */
  private renderBoardOptions(): void {
    // Clear existing options except the default
    const defaultOption = this.elements.boardSelect.querySelector('option[value=""]');
    this.elements.boardSelect.innerHTML = '';

    if (defaultOption) {
      this.elements.boardSelect.appendChild(defaultOption);
    }

    // Add board options
    for (const board of this.boards) {
      const option = document.createElement('option');
      option.value = board.boardId;
      option.textContent = board.boardName;
      this.elements.boardSelect.appendChild(option);
    }

    // Show the section if we have boards
    if (this.boards.length > 0) {
      this.elements.boardSelectorSection.classList.remove('hidden');
    }
  }

  /**
   * Show loading state
   */
  public showLoading(): void {
    this.elements.boardSelect.disabled = true;

    // Clear options and show loading
    this.elements.boardSelect.innerHTML = '<option value="">Loading boards...</option>';
  }

  /**
   * Hide loading state
   */
  public hideLoading(): void {
    this.elements.boardSelect.disabled = false;
  }

  /**
   * Show empty state when no boards are available
   */
  public showEmptyState(): void {
    this.elements.boardSelect.innerHTML = '<option value="">No boards available</option>';
    this.elements.boardSelect.disabled = true;
  }

  /**
   * Clear the board selector
   */
  public clear(): void {
    this.boards = [];
    this.selectedBoard = null;
    this.elements.boardSelect.innerHTML = '<option value="">Choose a board...</option>';
    this.elements.boardSelect.value = '';
    this.elements.boardSelectorSection.classList.add('hidden');
  }

  /**
   * Get the currently selected board
   */
  public getSelectedBoard(): BoardSelection | null {
    return this.selectedBoard;
  }

  /**
   * Get all available boards
   */
  public getBoards(): BoardSelection[] {
    return this.boards;
  }
}