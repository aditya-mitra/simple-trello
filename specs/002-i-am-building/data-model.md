# Data Model: Simplified Trello Todo List Viewer

## Core Entities

### User
Represents the Trello account holder whose tasks are displayed.

```typescript
interface User {
  username: string;           // Trello username (stored in localStorage)
  trelloUserId?: string;     // Trello user ID (obtained from API)
  displayName?: string;      // User's display name from Trello
  avatarUrl?: string;        // User's avatar image URL
}
```

**Validation Rules:**
- `username`: Required, non-empty string, trimmed
- `trelloUserId`: Optional, UUID format when present
- `displayName`: Optional, max 255 characters
- `avatarUrl`: Optional, valid URL format when present

**Storage:**
- Persisted in browser localStorage as JSON
- Key: `trello-username`

### Todo/Task
Individual Trello card/task with comprehensive information.

```typescript
interface Todo {
  id: string;                    // Trello card ID
  name: string;                  // Card title/name
  desc: string | null;          // Card description (markdown)
  due: string | null;           // ISO date string for due date
  dueComplete: boolean;          // Whether due date is marked complete
  closed: boolean;               // Whether card is archived
  url: string;                   // Direct URL to Trello card
  shortUrl: string;              // Shortened Trello URL
  pos: number;                   // Position in list
  labels: Label[];               // Array of labels
  checklists: Checklist[];      // Array of checklists
  members: Member[];             // Array of assigned members
  badges: {
    votes: number;
    viewingMemberVoted: boolean;
    subscribed: boolean;
    fogbugz: string;
    checkItems: number;
    checkItemsChecked: number;
    comments: number;
    attachments: number;
    description: boolean;
    due: string | null;
    dueComplete: boolean;
  };
  idBoard: string;              // Board ID
  idList: string;               // List ID
  dateLastActivity: string;     // ISO date string
  shortLink: string;            // Short link identifier
}
```

### Label
Color-coded labels for categorization.

```typescript
interface Label {
  id: string;
  idBoard: string;
  name: string;
  color: string;              // Color name (red, blue, green, etc.)
  uses: number;
}
```

### Checklist
Task checklists within cards.

```typescript
interface Checklist {
  id: string;
  name: string;
  pos: number;
  checkItems: CheckItem[];
}

interface CheckItem {
  id: string;
  name: string;
  nameData?: {
    emoji: Record<string, unknown>;
  };
  pos: number;
  state: 'incomplete' | 'complete';
}
```

### Member
Team members assigned to cards.

```typescript
interface Member {
  id: string;
  avatarHash: string | null;
  avatarUrl: string | null;
  fullName: string;
  initials: string;
  username: string;
}
```

## State Transitions

### Todo Status Transitions
```
[incomplete] ──(mark complete)──> [complete]
[complete] ──(mark incomplete)──> [incomplete]
[any] ──(archive)──> [archived]
```

**Business Rules:**
- Only non-archived todos can be marked complete/incomplete
- Due dates can be marked complete independently of card completion
- Archived cards are hidden from main view but can be shown via filter

### Checklist Item Transitions
```
[incomplete] ──(check)──> [complete]
[complete] ──(uncheck)──> [incomplete]
```

## Data Relationships

```
User (1) ──has──> (many) Todo
Todo (1) ──has──> (many) Label
Todo (1) ──has──> (many) Checklist
Todo (1) ──has──> (many) Member
Checklist (1) ──has──> (many) CheckItem
```

## API Data Mapping

### Trello API Response → Internal Model
The Trello API returns cards with extensive metadata. Key mappings:

- `id` → `Todo.id`
- `name` → `Todo.name`
- `desc` → `Todo.desc`
- `due` → `Todo.due`
- `dueComplete` → `Todo.dueComplete`
- `closed` → `Todo.closed`
- `labels[]` → `Todo.labels[]`
- `checklists[]` → `Todo.checklists[]`
- `members[]` → `Todo.members[]`

### Error Handling
- Invalid/missing data: Use sensible defaults (empty arrays, null values)
- API failures: Preserve last known good state in memory
- Network errors: Show cached data with stale indicator

## Validation Rules

### Username Storage
- Must be valid Trello username format
- Trimmed of whitespace
- Non-empty after trimming
- Maximum 255 characters

### Todo Data
- `id`: Must be valid Trello card ID format
- `name`: Required, non-empty after trimming
- `due`: Must be valid ISO date string or null
- `pos`: Must be positive number
- `url`: Must be valid Trello URL format

### UI Constraints
- Touch targets: Minimum 44px for mobile interaction
- Text truncation: Long descriptions truncated with "show more" option
- Image loading: Lazy load avatars and attachments
- List virtualization: For performance with large todo lists (>100 items)

## Performance Considerations

### Memory Management
- Limit in-memory todos to current view (pagination if needed)
- Clear cached data after session timeout
- Optimize checklist rendering for cards with many items

### Data Freshness
- Cache todo data for 5 minutes
- Background refresh when app gains focus
- Manual refresh button for immediate updates

## Security & Privacy

### Data Storage
- Username only stored in localStorage
- No API keys or tokens in client storage
- Clear sensitive data on logout/error

### API Security
- All API calls through secure HTTPS
- API key managed server-side (environment variables)
- Input sanitization for all user data