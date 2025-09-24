# Board Selection Validation Manual Test

**Test ID**: T005
**Feature**: Board Selection Interface
**Purpose**: Validate board selection dropdown and persistence

## Prerequisites
- Completed API authentication (see api-validation.md)
- Trello account with multiple boards
- Application loaded and authenticated

## Test Scenarios

### Scenario 1: Board Dropdown Population
**Objective**: Verify board selection dropdown displays user's boards

**Steps**:
1. Complete authentication process
2. Wait for board dropdown to populate
3. Click on board selection dropdown
4. Examine available options

**Expected Results**:
- Dropdown shows all user's accessible boards
- Board names are clearly displayed
- No duplicate entries
- Boards are sorted alphabetically or by recent activity

**Pass/Fail Criteria**:
- ✅ PASS: All boards visible, clear naming, no duplicates
- ❌ FAIL: Missing boards, unclear names, duplicates present

### Scenario 2: Board Selection
**Objective**: Verify selecting a board loads its tasks

**Steps**:
1. Click on board selection dropdown
2. Select a board with known cards
3. Observe task list loading behavior
4. Verify tasks match selected board

**Expected Results**:
- Task list updates to show selected board's cards
- Loading indicator during fetch (if applicable)
- Task names and statuses match Trello board
- Board selection persists in UI

**Pass/Fail Criteria**:
- ✅ PASS: Correct tasks loaded, UI updates properly
- ❌ FAIL: Wrong tasks, no loading, UI inconsistencies

### Scenario 3: Board Selection Persistence
**Objective**: Verify selected board persists across sessions

**Steps**:
1. Select a specific board
2. Wait for tasks to load
3. Refresh the page
4. Observe board selection after reload

**Expected Results**:
- Same board remains selected after refresh
- Tasks from selected board load automatically
- No need to re-select board

**Pass/Fail Criteria**:
- ✅ PASS: Board selection persists, automatic reload
- ❌ FAIL: Selection lost, reverts to default/empty

### Scenario 4: Empty Board Selection
**Objective**: Verify behavior when selecting board with no cards

**Steps**:
1. Create or find a board with no cards in Trello
2. Select this empty board in the application
3. Observe task list display

**Expected Results**:
- Task list shows "No tasks found" message
- No loading errors or crashes
- Clean empty state display

**Pass/Fail Criteria**:
- ✅ PASS: Clear "No tasks found" message, no errors
- ❌ FAIL: Error messages, crashes, unclear empty state

### Scenario 5: Board with Many Cards
**Objective**: Verify handling of boards with 50+ cards

**Steps**:
1. Select a board with 50+ cards (or create test data)
2. Observe initial loading behavior
3. Check if pagination triggers correctly
4. Verify performance remains acceptable

**Expected Results**:
- Only first 50 cards load initially
- "Load more" button appears if more cards exist
- Loading time remains under 2 seconds
- UI remains responsive

**Pass/Fail Criteria**:
- ✅ PASS: Pagination works, good performance, responsive UI
- ❌ FAIL: All cards load at once, slow performance, UI freezes

### Scenario 6: Board Access Permissions
**Objective**: Verify handling of boards with restricted access

**Steps**:
1. If available, try accessing a board with limited permissions
2. Observe error handling behavior
3. Verify user feedback for access issues

**Expected Results**:
- Clear error message for access denied scenarios
- Application doesn't crash or hang
- Option to select different board

**Pass/Fail Criteria**:
- ✅ PASS: Clear error messages, graceful degradation
- ❌ FAIL: Application crashes, unclear errors

### Scenario 7: Board Selection Change
**Objective**: Verify switching between different boards

**Steps**:
1. Select first board and verify tasks load
2. Switch to different board
3. Verify new tasks load correctly
4. Switch back to original board

**Expected Results**:
- Task list updates correctly for each board
- No residual tasks from previous board
- Selection state updates accurately
- Performance remains consistent

**Pass/Fail Criteria**:
- ✅ PASS: Clean board switching, correct tasks, good performance
- ❌ FAIL: Mixed tasks, stale data, performance degradation

## Test Data Requirements
- Trello account with 3+ boards minimum
- At least one empty board
- At least one board with 50+ cards
- Boards with different list structures (To Do, Done, etc.)
- Mix of public and private boards (if applicable)

## Environment Variations
- Different browser types and versions
- Various screen sizes (desktop, tablet, mobile)
- Different network speeds (fast, slow, intermittent)
- Different Trello account types (free, paid)

## Performance Benchmarks
- Board dropdown population: < 1 second
- Board selection and task loading: < 2 seconds
- Board switching: < 1 second
- Memory usage should remain stable during board changes

## Notes
- Test with both small and large boards
- Verify localStorage persistence across browser sessions
- Check for memory leaks during repeated board switching
- Ensure accessibility standards for dropdown interaction