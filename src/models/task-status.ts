/**
 * TaskStatus interface representing column/list information from Trello board
 */
export interface TaskStatus {
  /** Trello list ID */
  listId: string;

  /** List name (e.g., "To Do", "In Progress", "Done") */
  name: string;

  /** Order position on board */
  position: number;

  /** Whether this status represents completion */
  isCompleted: boolean;
}