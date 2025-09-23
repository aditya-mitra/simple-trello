# Data Model: Trello Boards Display Page

## Overview
Data model for the browser-based Trello boards display application, defining entities and their relationships based on the Trello REST API response format.

## Core Entities

### Board
Represents a Trello board from the `/1/members/me/boards` API endpoint.

**Properties**:
```typescript
interface Board {
  id: string;              // Trello board ID (required, unique)
  name: string;            // Board display name (required)
  url: string;             // Direct link to board on trello.com (required)
  desc?: string;           // Board description (optional, may be empty)
  closed: boolean;         // Whether board is archived (required)

  // Additional API properties available but not displayed per requirements
  organization?: {
    id: string;
    name: string;
    displayName: string;
  };
  prefs?: BoardPreferences;
  labelNames?: Record<string, string>;
  memberships?: Membership[];
}
```

**Validation Rules**:
- `id` must be non-empty string matching Trello ID format (24 hex characters)
- `name` must be non-empty string, max 16384 characters per Trello limits
- `url` must be valid HTTPS URL starting with `https://trello.com/b/`
- `closed` must be boolean value (false for active, true for archived)

**State Transitions**:
- Board can transition from `closed: false` to `closed: true` (archived)
- Board name and description can be updated via Trello interface
- Board URL remains constant throughout board lifetime

### ApiCredentials
Manages user authentication data for Trello API access.

**Properties**:
```typescript
interface ApiCredentials {
  apiKey: string;          // Trello API key (required)
  token: string;           // User authorization token (required)
  isValid?: boolean;       // Validation status (computed)
  lastValidated?: Date;    // Last successful API call timestamp
}
```

**Validation Rules**:
- `apiKey` must contain only alphanumeric characters (per FR-013)
- `token` must contain only alphanumeric characters (per FR-013)
- Validation occurs on blur events only (per clarifications)
- Both fields required for any API operations
- Credentials considered invalid after 401 response from API

**Storage Constraints**:
- Stored in localStorage for persistence (per technical context)
- Error messages display exact validation error and resolution (per FR-015)
- Red border and error text removed only on next blur with valid input (per FR-014)

### AppState
Manages overall application state and user interactions.

**Properties**:
```typescript
interface AppState {
  credentials: ApiCredentials | null;
  boards: Board[];
  loading: boolean;
  error: string | null;
  lastRefresh?: Date;
}
```

**State Transitions**:
- Initial state: `{ credentials: null, boards: [], loading: false, error: null }`
- On credential input: `loading: true`, clear previous error
- On successful API response: `boards` populated, `loading: false`, `error: null`
- On API error: `loading: false`, `error` set with user-friendly message
- On refresh: `loading: true`, preserve existing boards until new data loads

## Data Flow

### Authentication Flow
1. User enters API key and token in input fields
2. Credentials validated via API call to `/1/members/me/boards`
3. On success: credentials stored in sessionStorage, boards displayed
4. On failure: error popup shown, credentials cleared

### Board Loading Flow
1. Valid credentials trigger API request with loading state
2. API response parsed and validated against Board interface
3. Only active boards (`closed: false`) displayed in UI per requirements
4. Board list sorted alphabetically by name for consistent display

### Error Handling Flow
1. API errors trigger user-friendly popup messages
2. Network errors show generic "connection failed" message
3. Authentication errors prompt user to re-enter credentials
4. Rate limit errors (429) trigger exponential backoff retry

## Persistence Strategy

### Local Storage
- API credentials stored in localStorage for persistence across sessions
- No board data persistence (fresh load on each session)
- Error states cleared on page refresh
- Credentials persist until explicitly cleared or browser storage cleared

### Memory Storage
- Active board list maintained in memory during session
- Loading states and error messages in memory only
- No localStorage usage per security requirements

## Data Relationships

### Primary Relationships
- One `ApiCredentials` → Many `Board` (via API ownership)
- One `AppState` → One `ApiCredentials` (current session)
- One `AppState` → Many `Board` (current display list)

### Derived Data
- Board display order computed from alphabetical sort
- Loading states derived from API request status
- Error messages derived from HTTP response codes
- Board URLs used directly for navigation (no transformation)

## Constraints and Assumptions

### Data Volume
- Expected <100 boards per user (typical Trello usage)
- Minimal memory footprint (<1MB total app state)
- No pagination required for board list

### Performance
- Board data cached for session duration
- No automatic refresh (manual refresh only per requirements)
- API calls throttled to respect rate limits (300/10sec)

### Browser Compatibility
- Uses modern TypeScript interfaces (ES2020+ target)
- localStorage support required (available in all target browsers)
- No polyfills needed for target browser versions

This data model provides the foundation for implementing the simple vertical board list display while maintaining type safety and following constitutional requirements for browser-first architecture.