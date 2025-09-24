/**
 * BoardSelection interface representing the currently selected Trello board
 */
export interface BoardSelection {
  /** Trello board ID */
  boardId: string;

  /** Human-readable board name */
  boardName: string;

  /** When board was selected */
  selectedAt: Date;

  /** Number of tasks on board */
  taskCount: number;
}