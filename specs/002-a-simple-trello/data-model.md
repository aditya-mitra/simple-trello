# Data Model: Simple Trello Todo List

**Date**: 2025-09-24
**Feature**: Simple Trello Todo List
**Status**: Complete

## Core Entities

### TodoItem
Represents a Trello card displayed in the todo list interface.

**Fields**:
- `id: string` - Trello card ID (unique identifier)
- `name: string` - Task name from Trello card title
- `status: string` - Current column/list name from Trello board
- `completed: boolean` - Completion state (derived from Trello card status)
- `boardId: string` - Reference to parent Trello board
- `lastUpdated: Date` - Timestamp of last sync with Trello

**Validation Rules**:
- `id` must be non-empty Trello card ID
- `name` must be non-empty string (max 255 characters)
- `status` must match valid Trello list names
- `boardId` must be valid Trello board ID

**State Transitions**:
```
pending -> completed (user marks done)
completed -> pending (user marks undone)
```

### BoardSelection
Represents the currently selected Trello board context.

**Fields**:
- `boardId: string` - Trello board ID
- `boardName: string` - Human-readable board name
- `selectedAt: Date` - When board was selected
- `taskCount: number` - Number of tasks on board

**Validation Rules**:
- `boardId` must be valid Trello board ID
- `boardName` must be non-empty string
- `taskCount` must be non-negative integer

### TaskStatus
Represents column/list information from Trello board.

**Fields**:
- `listId: string` - Trello list ID
- `name: string` - List name (e.g., "To Do", "In Progress", "Done")
- `position: number` - Order position on board
- `isCompleted: boolean` - Whether this status represents completion

**Validation Rules**:
- `listId` must be valid Trello list ID
- `name` must be non-empty string
- `position` must be non-negative number

## Data Relationships

```
BoardSelection (1) ─── (0..*) TodoItem
TaskStatus (1) ─── (0..*) TodoItem
```

### Relationship Rules
- Each TodoItem belongs to exactly one BoardSelection
- Each TodoItem has exactly one TaskStatus
- BoardSelection can have 0 to many TodoItems
- TaskStatus can be associated with 0 to many TodoItems

## Storage Schema

### localStorage Keys
```typescript
interface StorageSchema {
  'trello-api-key': string;           // Encrypted API credentials
  'selected-board': BoardSelection;    // Current board context
  'cached-tasks': TodoItem[];         // Cached task list
  'last-sync': string;                // ISO timestamp of last API sync
}
```

### Memory Structures
```typescript
interface AppState {
  board: BoardSelection | null;
  tasks: TodoItem[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;  // For pagination
  loadedCount: number;
}
```

## Data Flow

### Task Loading Flow
1. Load BoardSelection from localStorage
2. Fetch tasks from Trello API using boardId
3. Transform Trello cards to TodoItem entities
4. Cache TodoItem array in localStorage
5. Update AppState with loaded tasks

### Task Status Update Flow
1. User toggles completion in UI
2. Update TodoItem.completed locally
3. Sync change to Trello API (move card between lists)
4. Update localStorage cache on success
5. Revert local change on API failure

### Board Selection Flow
1. User selects board from available boards
2. Create BoardSelection entity
3. Store in localStorage
4. Trigger task loading flow
5. Clear previous task cache

## Validation Constraints

### Business Rules
- Maximum 50 tasks loaded per page (performance constraint)
- Task names limited to 255 characters (UI constraint)
- Board selection persists across sessions
- Cached data expires after 24 hours without sync

### Data Integrity
- All entities must have valid IDs
- Completion status must sync with Trello list position
- Cached data must include last-sync timestamps
- API failures must preserve local state consistency

## Error Handling

### Data Validation Errors
- Invalid Trello IDs: Log error, show user message
- Network timeouts: Preserve local state, show retry option
- API rate limits: Implement exponential backoff
- Storage quota exceeded: Clear old cache data

### Data Recovery
- Corrupted localStorage: Reset to empty state
- API authentication failure: Prompt for re-authentication
- Sync conflicts: Prefer Trello API state over local cache