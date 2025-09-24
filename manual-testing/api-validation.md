# Trello API Validation Manual Test

**Test ID**: T004
**Feature**: Trello API Integration
**Purpose**: Validate Trello REST API connectivity and authentication

## Prerequisites
- Valid Trello account
- Trello API key from https://trello.com/app-key
- Trello token with read/write permissions

## Test Scenarios

### Scenario 1: API Authentication
**Objective**: Verify API key and token authentication works

**Steps**:
1. Open browser developer tools (F12)
2. Navigate to the application
3. Enter API key when prompted
4. Enter token when prompted
5. Check browser console for authentication success/failure

**Expected Results**:
- No authentication errors in console
- API key and token stored in localStorage
- Application proceeds to board selection

**Pass/Fail Criteria**:
- ✅ PASS: Authentication successful, localStorage contains encrypted credentials
- ❌ FAIL: Authentication errors, unable to proceed

### Scenario 2: Get User Boards
**Objective**: Verify retrieval of user's Trello boards

**Steps**:
1. Complete authentication (Scenario 1)
2. Observe board dropdown population
3. Check network tab for GET /1/members/me/boards request
4. Verify response contains board list

**Expected Results**:
- Board dropdown shows user's boards
- Network request returns 200 OK
- Response contains board objects with id and name fields

**Pass/Fail Criteria**:
- ✅ PASS: Boards displayed correctly, API call successful
- ❌ FAIL: Empty dropdown, 401/403 errors, malformed response

### Scenario 3: Get Board Cards
**Objective**: Verify retrieval of cards from selected board

**Steps**:
1. Select a board with existing cards
2. Observe task list population
3. Check network tab for GET /1/boards/{boardId}/cards request
4. Verify response contains card data

**Expected Results**:
- Task list displays cards from selected board
- Network request returns 200 OK
- Response contains card objects with id, name, list properties

**Pass/Fail Criteria**:
- ✅ PASS: Cards displayed correctly, proper API response
- ❌ FAIL: Empty task list, API errors, missing card data

### Scenario 4: Update Card List (Task Completion)
**Objective**: Verify ability to move cards between lists

**Steps**:
1. Select board with multiple lists (To Do, In Progress, Done)
2. Mark an incomplete task as complete
3. Check network tab for PUT /1/cards/{cardId} request
4. Verify card moves to appropriate list in Trello

**Expected Results**:
- Task completion updates in UI immediately
- Network request returns 200 OK
- Card moves to completed list in actual Trello board

**Pass/Fail Criteria**:
- ✅ PASS: Task status updates, Trello board reflects change
- ❌ FAIL: UI update without API sync, 403/404 errors

### Scenario 5: Error Handling
**Objective**: Verify proper handling of API errors

**Steps**:
1. Disconnect internet connection
2. Try to refresh task list
3. Observe error message display
4. Reconnect internet and try retry button

**Expected Results**:
- Clear error message displayed
- Retry button available
- Normal operation resumes after reconnection

**Pass/Fail Criteria**:
- ✅ PASS: User-friendly error messages, retry functionality works
- ❌ FAIL: Silent failures, application crashes, no recovery option

### Scenario 6: Rate Limiting
**Objective**: Verify graceful handling of API rate limits

**Steps**:
1. Rapidly refresh task list multiple times
2. Monitor for rate limit responses (429 status)
3. Observe application behavior during rate limiting
4. Wait for rate limit reset and verify recovery

**Expected Results**:
- Application handles 429 responses gracefully
- User informed of rate limiting
- Automatic or manual retry after cool-down period

**Pass/Fail Criteria**:
- ✅ PASS: Rate limits handled without crashes, user feedback provided
- ❌ FAIL: Application errors, no rate limit handling

## Test Data Requirements
- Trello account with at least 2 boards
- At least one board with 5+ cards
- At least one board with multiple lists (To Do, Done, etc.)
- Test boards should have varying card counts (0, few, 50+)

## Environment Setup
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Stable internet connection
- Trello account with API access enabled
- Developer tools access for network monitoring

## Notes
- Tests should be performed on different browsers
- API responses may vary based on Trello account permissions
- Rate limits: 300 requests per 10 seconds per token
- Network errors should be simulated for comprehensive testing