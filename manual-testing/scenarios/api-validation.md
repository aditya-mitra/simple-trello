# API Validation Testing

## Overview
Manual validation scenarios for testing the Trello API integration at the `/1/members/me/boards` endpoint.

## Prerequisites
- Valid Trello API key (32-character hex string)
- Valid authorization token (64-character hex string)
- Internet connection
- cURL command-line tool or REST client

## Test Scenarios

### Scenario 1: Valid Credentials Test

**Purpose**: Verify API responds correctly with valid credentials

**cURL Command**:
```bash
curl -X GET "https://api.trello.com/1/members/me/boards?key=YOUR_API_KEY&token=YOUR_TOKEN&fields=id,name,url,desc,closed" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --write-out "HTTP Status: %{http_code}\nResponse Time: %{time_total}s\n"
```

**Expected Response**:
- HTTP Status: 200
- Response Time: < 2 seconds
- JSON array of board objects
- Each board contains: id, name, url, desc, closed fields

**Example Response**:
```json
[
  {
    "id": "5e9a8f6b2c3d4e5f6a7b8c9d",
    "name": "My Project Board",
    "url": "https://trello.com/b/5e9a8f6b2c3d4e5f6a7b8c9d/my-project-board",
    "desc": "Main project tracking board",
    "closed": false
  }
]
```

### Scenario 2: Invalid API Key Test

**Purpose**: Verify proper error handling for invalid API key

**cURL Command**:
```bash
curl -X GET "https://api.trello.com/1/members/me/boards?key=invalid_key&token=YOUR_TOKEN&fields=id,name,url,desc,closed" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --write-out "HTTP Status: %{http_code}\nResponse Time: %{time_total}s\n"
```

**Expected Response**:
- HTTP Status: 401 (Unauthorized)
- Error message about invalid API key
- Response time < 1 second

### Scenario 3: Invalid Token Test

**Purpose**: Verify proper error handling for invalid token

**cURL Command**:
```bash
curl -X GET "https://api.trello.com/1/members/me/boards?key=YOUR_API_KEY&token=invalid_token&fields=id,name,url,desc,closed" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --write-out "HTTP Status: %{http_code}\nResponse Time: %{time_total}s\n"
```

**Expected Response**:
- HTTP Status: 401 (Unauthorized)
- Error message about unauthorized token
- Response time < 1 second

### Scenario 4: Rate Limiting Test

**Purpose**: Test rate limiting behavior (300 requests per 10 seconds)

**Test Process**:
1. Make rapid successive API calls using valid credentials
2. Monitor for 429 (Too Many Requests) response
3. Check response headers for rate limit information

**cURL Command** (run in loop):
```bash
for i in {1..10}; do
  echo "Request $i:"
  curl -X GET "https://api.trello.com/1/members/me/boards?key=YOUR_API_KEY&token=YOUR_TOKEN&fields=id,name,url" \
    -H "Accept: application/json" \
    --write-out "Status: %{http_code}, Time: %{time_total}s\n" \
    -s -o /dev/null
  sleep 0.1
done
```

**Expected Behavior**:
- First several requests return 200
- Eventually receive 429 status
- Response headers include: `x-rate-limit-api-token-remaining`

### Scenario 5: Network Connectivity Test

**Purpose**: Test behavior when network is unavailable

**Test Process**:
1. Disconnect from internet
2. Attempt API call
3. Reconnect and retry

**Expected Behavior**:
- Request fails with connection error
- No HTTP status code (connection timeout)
- Application should handle network errors gracefully

### Scenario 6: Malformed URL Test

**Purpose**: Test handling of malformed API URLs

**cURL Command**:
```bash
curl -X GET "https://api.trello.com/1/invalid/endpoint?key=YOUR_API_KEY&token=YOUR_TOKEN" \
  -H "Accept: application/json" \
  --write-out "HTTP Status: %{http_code}\n"
```

**Expected Response**:
- HTTP Status: 404 (Not Found)
- Error message about invalid endpoint

## Response Validation Checklist

For successful API responses (200 status):

- [ ] Response is valid JSON array
- [ ] Each board object contains required fields:
  - [ ] `id` (24-character string)
  - [ ] `name` (non-empty string)
  - [ ] `url` (valid trello.com URL)
  - [ ] `closed` (boolean value)
- [ ] Optional fields properly formatted:
  - [ ] `desc` (string or null)
  - [ ] `organization` (object or null)
- [ ] No sensitive data in response
- [ ] Response time under 2 seconds for typical board counts

## Error Response Validation

For error responses:

- [ ] HTTP status code matches error type
- [ ] Error message is user-friendly
- [ ] No sensitive information leaked in error
- [ ] Consistent error format across different error types

## Logging Validation

During API testing, verify console output includes:

- [ ] Request timestamp and method
- [ ] Sanitized URL (credentials removed)
- [ ] Response status and timing
- [ ] No sensitive data in logs

## Test Data Requirements

**Valid Credentials**:
- API Key: 32-character hexadecimal string
- Token: 64-character hexadecimal string
- Account with at least one accessible board

**Test Environment**:
- Modern browser with console access
- Network connectivity
- Trello account in good standing

## Troubleshooting Common Issues

**401 Unauthorized**:
- Verify API key is correct and active
- Ensure token has proper permissions
- Check if API key/token pair is valid

**429 Rate Limited**:
- Wait 10+ seconds before retrying
- Implement exponential backoff in application

**Network Errors**:
- Check internet connectivity
- Verify Trello service status
- Try different network (mobile data, etc.)

**CORS Issues** (browser testing):
- Ensure API key is configured for correct domain
- Check browser console for CORS errors
- Verify HTTPS is used for all requests