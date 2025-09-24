# Trello API Contracts

**Date**: 2025-09-24
**Feature**: Simple Trello Todo List
**API Version**: Trello REST API v1

## Authentication

### API Key Authentication
```http
GET /1/members/me/boards?key={apiKey}&token={token}
```

**Parameters**:
- `apiKey`: Trello application API key
- `token`: User authorization token

**Storage**: Store encrypted in localStorage as 'trello-api-key'

## Board Operations

### Get User Boards
**Endpoint**: `GET /1/members/me/boards`

**Request**:
```http
GET /1/members/me/boards?key={apiKey}&token={token}&fields=id,name
```

**Response**:
```json
[
  {
    "id": "5e7c1b1b1b1b1b1b1b1b1b1b",
    "name": "My Board"
  }
]
```

**Usage**: Board selection interface

### Get Board Cards
**Endpoint**: `GET /1/boards/{boardId}/cards`

**Request**:
```http
GET /1/boards/{boardId}/cards?key={apiKey}&token={token}&fields=id,name,list,closed&limit=50
```

**Response**:
```json
[
  {
    "id": "5e7c1b1b1b1b1b1b1b1b1b1c",
    "name": "Task 1",
    "list": {
      "id": "5e7c1b1b1b1b1b1b1b1b1b1d",
      "name": "To Do"
    },
    "closed": false
  }
]
```

**Usage**: Load tasks for todo list display

## Card Operations

### Update Card List
**Endpoint**: `PUT /1/cards/{cardId}`

**Request**:
```http
PUT /1/cards/{cardId}?key={apiKey}&token={token}
Content-Type: application/json

{
  "idList": "5e7c1b1b1b1b1b1b1b1b1b1e"
}
```

**Response**:
```json
{
  "id": "5e7c1b1b1b1b1b1b1b1b1b1c",
  "name": "Task 1",
  "list": {
    "id": "5e7c1b1b1b1b1b1b1b1b1b1e",
    "name": "Done"
  }
}
```

**Usage**: Mark task as complete/incomplete

## List Operations

### Get Board Lists
**Endpoint**: `GET /1/boards/{boardId}/lists`

**Request**:
```http
GET /1/boards/{boardId}/lists?key={apiKey}&token={token}&fields=id,name,pos
```

**Response**:
```json
[
  {
    "id": "5e7c1b1b1b1b1b1b1b1b1b1d",
    "name": "To Do",
    "pos": 16384
  },
  {
    "id": "5e7c1b1b1b1b1b1b1b1b1b1e",
    "name": "Done",
    "pos": 32768
  }
]
```

**Usage**: Determine completion status mapping

## Error Responses

### Authentication Error
```json
{
  "message": "invalid key",
  "error": "ERROR"
}
```
**HTTP Status**: 401 Unauthorized

### Rate Limit Error
```json
{
  "message": "API rate limit exceeded",
  "error": "ERROR"
}
```
**HTTP Status**: 429 Too Many Requests

### Not Found Error
```json
{
  "message": "The requested resource was not found.",
  "error": "ERROR"
}
```
**HTTP Status**: 404 Not Found

## Client Implementation

### Base Configuration
```typescript
interface TrelloConfig {
  baseUrl: 'https://api.trello.com';
  apiKey: string;
  token: string;
}
```

### Error Handling Strategy
- 401: Redirect to re-authentication
- 429: Exponential backoff retry
- 404: Show "Board not found" message
- Network errors: Show retry button
- Timeout: 30 second request timeout

### Request Rate Limits
- 300 requests per 10 seconds per token
- 100 requests per 10 seconds per API key
- Implement client-side rate limiting

### Caching Strategy
- Cache board list for 1 hour
- Cache card data for 5 minutes
- Cache list data for 30 minutes
- Invalidate cache on user actions