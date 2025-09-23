# Trello API Contract

## API Endpoint

**URL**: `GET https://api.trello.com/1/members/me/boards`

**Purpose**: Retrieve all boards accessible to the authenticated user

## Authentication
- **Method**: URL Query Parameters
- **Parameters**:
  - `key`: User's Trello API key (alphanumeric characters only)
  - `token`: User's authorization token (alphanumeric characters only)
- **Example**: `?key=abc123&token=def456&fields=id,name,url`

## Request Parameters

| Parameter | Required | Type | Description |
|-----------|----------|------|-------------|
| `key` | Yes | string | Trello API key |
| `token` | Yes | string | User authorization token |
| `fields` | No | string | Comma-separated list of fields to return |

**Recommended fields**: `id,name,url,desc,closed`

## Response Format

### Success Response (200 OK)
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "name": "My Project Board",
    "url": "https://trello.com/b/abc123/my-project-board",
    "desc": "Description of the board",
    "closed": false
  },
  {
    "id": "507f1f77bcf86cd799439012",
    "name": "Archived Board",
    "url": "https://trello.com/b/def456/archived-board",
    "desc": "",
    "closed": true
  }
]
```

### Error Responses

#### 401 Unauthorized
```json
{
  "message": "unauthorized permission requested",
  "error": "Unauthorized"
}
```
**Cause**: Invalid API key or token
**User Action**: Re-enter valid credentials

#### 400 Bad Request
```json
{
  "message": "invalid value for key",
  "error": "Bad Request"
}
```
**Cause**: Malformed API key or token
**User Action**: Check credential format (alphanumeric only)

#### 429 Too Many Requests
```json
{
  "message": "API rate limit exceeded",
  "error": "Too Many Requests"
}
```
**Cause**: Exceeded 300 requests per 10 seconds
**User Action**: Wait before retrying

#### 503 Service Unavailable
```json
{
  "message": "Trello is temporarily unavailable",
  "error": "Service Unavailable"
}
```
**Cause**: Trello API maintenance or outage
**User Action**: Try again later

## Client Implementation Contract

### Request Logging Requirements
Every API request MUST log:
- Timestamp (ISO 8601 format)
- HTTP method (GET)
- Full URL (excluding sensitive parameters)
- Response status code
- Response time in milliseconds

### Error Handling Requirements
- 401 errors → Show popup/alert dialog with credential error message
- 400 errors → Show popup/alert dialog with format error message
- 429 errors → Show popup/alert with rate limit message
- 503 errors → Show popup/alert with service unavailability message
- Network errors → Show popup/alert with connection error message

### Validation Requirements
- API key must contain only alphanumeric characters
- Token must contain only alphanumeric characters
- Validation triggered only on input field blur events
- Invalid format shows red border + error text below field
- Error text describes exact problem and resolution steps

### Example Implementation
```typescript
async function fetchUserBoards(apiKey: string, token: string): Promise<Board[]> {
  const startTime = Date.now();
  const url = `https://api.trello.com/1/members/me/boards?key=${apiKey}&token=${token}&fields=id,name,url,desc,closed`;

  // Constitutional logging requirement
  console.log(`${new Date().toISOString()} GET ${url.replace(/[?&](key|token)=[^&]*/g, '$1=***')}`);

  try {
    const response = await fetch(url);
    const responseTime = Date.now() - startTime;

    console.log(`${new Date().toISOString()} Response: ${response.status} (${responseTime}ms)`);

    if (!response.ok) {
      await handleApiError(response);
      throw new Error(`HTTP ${response.status}`);
    }

    const boards: Board[] = await response.json();
    return boards.filter(board => !board.closed); // Show only active boards

  } catch (error) {
    if (error instanceof TypeError) {
      // Network error
      showErrorPopup('Connection failed. Please check your internet connection and try again.');
    }
    throw error;
  }
}

async function handleApiError(response: Response) {
  const error = await response.json().catch(() => ({}));

  switch (response.status) {
    case 401:
      showErrorPopup('Invalid API credentials. Please check your API key and token.');
      break;
    case 400:
      showErrorPopup('Invalid credential format. Use only letters and numbers.');
      break;
    case 429:
      showErrorPopup('Rate limit exceeded. Please wait before making another request.');
      break;
    case 503:
      showErrorPopup('Trello service is temporarily unavailable. Please try again later.');
      break;
    default:
      showErrorPopup(`Request failed with status ${response.status}. Please try again.`);
  }
}
```

This contract ensures constitutional compliance with logging requirements and specification compliance with error handling and validation requirements.