/**
 * TodoItem interface representing a Trello card in the todo list
 */
export interface TodoItem {
  /** Trello card ID (unique identifier) */
  id: string;

  /** Task name from Trello card title */
  name: string;

  /** Current column/list name from Trello board */
  status: string;

  /** Completion state (derived from Trello card status) */
  completed: boolean;

  /** Reference to parent Trello board */
  boardId: string;

  /** Timestamp of last sync with Trello */
  lastUpdated: Date;

  /** Trello list ID for the current status */
  listId: string;
}