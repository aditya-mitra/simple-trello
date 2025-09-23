# Trello Boards API Contract

## Overview
Contract definition for Trello REST API integration to fetch user boards.

## API Endpoint Contract

### GET /1/members/me/boards

**Purpose**: Retrieve all boards accessible to the authenticated user

**URL**: `https://api.trello.com/1/members/me/boards`

**Authentication**: API Key and Token via URL parameters

**Request Parameters**:
```typescript
interface BoardsRequest {
  key: string;        // Required: Trello API key (32 hex chars)
  token: string;      // Required: User authorization token (64 hex chars)
  fields?: string;    // Optional: Comma-separated field list
  cards?: 'open';     // Optional: Include open cards
  lists?: 'open';     // Optional: Include open lists
}
```

**Example Request**:
```
GET https://api.trello.com/1/members/me/boards?key=abc123&token=def456&fields=id,name,url,desc,closed
```

**Response Contract**:

**Success Response (200)**:
```typescript
interface BoardsResponse extends Array<TrelloBoard> {}

interface TrelloBoard {
  id: string;                    // 24-character board ID
  name: string;                  // Board display name
  url: string;                   // Board URL (https://trello.com/b/{id}/{name})
  desc: string;                  // Board description (may be empty)
  closed: boolean;               // Archive status (false=active, true=archived)

  // Optional fields (included based on request parameters)
  organization?: {
    id: string;
    name: string;
    displayName: string;
  };
  prefs?: {
    backgroundColor: string;
    backgroundImage?: string;
    backgroundBrightness: 'dark' | 'light';
  };
  labelNames?: Record<string, string>;
}
```

**Example Success Response**:
```json
[
  {
    "id": "5e9a8f6b2c3d4e5f6a7b8c9d",
    "name": "My Project Board",
    "url": "https://trello.com/b/5e9a8f6b2c3d4e5f6a7b8c9d/my-project-board",
    "desc": "Main project tracking board",
    "closed": false
  },
  {
    "id": "1a2b3c4d5e6f7g8h9i0j1k2l",
    "name": "Archived Board",
    "url": "https://trello.com/b/1a2b3c4d5e6f7g8h9i0j1k2l/archived-board",
    "desc": "",
    "closed": true
  }
]
```

**Error Responses**:

**401 Unauthorized**:
```json
{
  "message": "unauthorized token",
  "error": "Unauthorized"
}
```

**429 Too Many Requests**:
```json
{
  "message": "API rate limit exceeded",
  "error": "TooManyRequests"
}
```

**403 Forbidden**:
```json
{
  "message": "insufficient permissions",
  "error": "Forbidden"
}
```

## Implementation Contract

### Request Headers
```typescript
const headers = {
  'Accept': 'application/json',
  'Content-Type': 'application/json'
  // No Authorization header - use URL parameters
};
```

### Error Handling Contract
```typescript
interface ApiErrorHandler {
  handle401(): void;     // Show "Invalid credentials" popup
  handle429(): void;     // Implement exponential backoff
  handle403(): void;     // Show "Insufficient permissions" popup
  handle500(): void;     // Show "Service unavailable" popup
  handleNetwork(): void; // Show "Connection failed" popup
}
```

### Rate Limiting Contract
- Maximum 300 requests per 10 seconds per API key
- Maximum 100 requests per 10 seconds per token
- Implement client-side throttling to stay under limits
- Monitor response headers: `x-rate-limit-api-token-remaining`

### Logging Contract
Per constitutional requirements, all API requests must be logged:
```typescript
interface ApiLogger {
  logRequest(method: string, url: string, timestamp: Date): void;
  logResponse(status: number, responseTime: number, timestamp: Date): void;
  // Never log sensitive data (tokens, API keys)
}
```

## Validation Contract

### Request Validation
```typescript
function validateCredentials(apiKey: string, token: string): boolean {
  return apiKey.length === 32 &&
         /^[a-f0-9]{32}$/.test(apiKey) &&
         token.length === 64 &&
         /^[a-f0-9]{64}$/.test(token);
}
```

### Response Validation
```typescript
function validateBoardResponse(data: unknown): data is TrelloBoard[] {
  return Array.isArray(data) &&
         data.every(board =>
           typeof board.id === 'string' &&
           typeof board.name === 'string' &&
           typeof board.url === 'string' &&
           typeof board.closed === 'boolean'
         );
}
```

## CORS Configuration Requirements

### Development Environment
- Add `http://localhost:3000` to allowed origins in Trello API key settings
- For Vite dev server, may need to disable Chrome's third-party storage partitioning

### Production Environment
- Add production domain to allowed origins
- Ensure HTTPS for all requests (required by Trello)
- File:// protocol may require browser security flag modifications

## Browser Compatibility Requirements

### Supported Browsers
- Chrome 107+ (ES2022 support)
- Firefox 104+ (ES2022 support)
- Safari 16+ (ES2022 support)
- Edge 107+ (ES2022 support)

### Required Browser APIs
- `fetch()` API for HTTP requests
- `sessionStorage` for credential persistence
- `JSON` parsing for API responses
- `URL` constructor for request building

This contract ensures consistent API integration while maintaining security and performance requirements specified in the constitutional principles.