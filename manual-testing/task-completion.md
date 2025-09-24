# Task Completion Validation Manual Test

**Test ID**: T007
**Feature**: Task Completion Toggle and Trello Synchronization
**Purpose**: Validate task completion marking and sync with Trello board

## Prerequisites
- Completed authentication and board selection
- Board with cards in multiple lists (To Do, In Progress, Done)
- Tasks displayed in task list interface

## Test Scenarios

### Scenario 1: Mark Task as Complete
**Objective**: Verify marking incomplete task as complete

**Steps**:
1. Identify an incomplete task (not in "Done" list)
2. Click completion toggle/checkbox for the task
3. Observe immediate UI feedback
4. Check Trello board for card movement
5. Verify network request in browser dev tools

**Expected Results**:
- Task immediately shows as completed in UI (strikethrough, checkmark)
- Task moves to "Done" list in Trello board
- PUT request sent to Trello API (/1/cards/{cardId})
- API request includes correct list ID for "Done" status

**Pass/Fail Criteria**:
- ✅ PASS: UI updates instantly, Trello sync successful, API call made
- ❌ FAIL: No UI update, Trello not updated, API call fails

### Scenario 2: Mark Task as Incomplete
**Objective**: Verify marking completed task as incomplete

**Steps**:
1. Identify a completed task (in "Done" list)
2. Click completion toggle/checkbox to unmark
3. Observe UI changes
4. Check Trello board for card movement
5. Monitor API request

**Expected Results**:
- Task returns to normal incomplete styling
- Task moves from "Done" to appropriate active list (To Do/In Progress)
- API request made to update card list
- Task repositions correctly in UI groupings

**Pass/Fail Criteria**:
- ✅ PASS: UI reverts, Trello updated, card moved to active list
- ❌ FAIL: UI doesn't change, Trello unchanged, API errors

### Scenario 3: Rapid Task Completion Toggling
**Objective**: Verify handling of quick successive completion toggles

**Steps**:
1. Rapidly click completion toggle multiple times for same task
2. Observe UI behavior during rapid clicking
3. Check final state in both UI and Trello
4. Monitor API requests for duplicates or conflicts

**Expected Results**:
- UI provides appropriate feedback during rapid changes
- Final state reflects last action (complete or incomplete)
- No duplicate or conflicting API requests
- Trello board matches final UI state

**Pass/Fail Criteria**:
- ✅ PASS: Stable final state, no API conflicts, consistent sync
- ❌ FAIL: UI confusion, API conflicts, inconsistent states

### Scenario 4: Multiple Task Completion
**Objective**: Verify completing multiple tasks simultaneously

**Steps**:
1. Mark 5-10 different tasks as complete in quick succession
2. Observe individual UI updates
3. Check all corresponding Trello board changes
4. Monitor API request queue and responses

**Expected Results**:
- Each task updates individually in UI
- All tasks move to "Done" list in Trello
- Multiple API requests handled efficiently
- No performance degradation or UI freezing

**Pass/Fail Criteria**:
- ✅ PASS: All tasks update correctly, efficient API handling
- ❌ FAIL: Some tasks fail to update, API bottlenecks, UI freezing

### Scenario 5: Completion with Network Issues
**Objective**: Verify behavior when completion fails due to network

**Steps**:
1. Disconnect internet or block API requests
2. Attempt to mark task as complete
3. Observe error handling behavior
4. Reconnect network and verify recovery

**Expected Results**:
- UI shows optimistic update initially
- Error message displayed when sync fails
- Task state reverts or shows pending/error state
- Retry mechanism available
- Recovery works when network restored

**Pass/Fail Criteria**:
- ✅ PASS: Clear error handling, retry available, recovery works
- ❌ FAIL: Silent failure, no error feedback, no recovery option

### Scenario 6: Completion State Persistence
**Objective**: Verify completion changes persist across app sessions

**Steps**:
1. Mark several tasks as complete
2. Refresh the application
3. Verify completion states maintained
4. Check against Trello board state

**Expected Results**:
- Completion states persist after refresh
- UI correctly shows completed/incomplete status
- States match current Trello board configuration
- No discrepancies between app and Trello

**Pass/Fail Criteria**:
- ✅ PASS: States persist correctly, consistent with Trello
- ❌ FAIL: States lost on refresh, inconsistencies with Trello

### Scenario 7: Completion with Different List Configurations
**Objective**: Verify completion works with various board list setups

**Steps**:
1. Test with boards having different "Done" list names
2. Test with boards having multiple completion lists
3. Test with custom list configurations
4. Verify completion logic adapts correctly

**Expected Results**:
- Application correctly identifies completion lists
- Tasks move to appropriate "done" lists
- Works with custom list names and configurations
- No hardcoded assumptions about list names

**Pass/Fail Criteria**:
- ✅ PASS: Adapts to different list configs, flexible completion logic
- ❌ FAIL: Hardcoded assumptions, fails with custom lists

### Scenario 8: Completion Permission Handling
**Objective**: Verify handling when user lacks card edit permissions

**Steps**:
1. Use board where user has read-only access (if available)
2. Attempt to mark tasks as complete
3. Observe permission error handling
4. Verify appropriate user feedback

**Expected Results**:
- Clear error message for insufficient permissions
- UI prevents or reverts completion attempts
- No confusing state changes
- Helpful guidance for permission issues

**Pass/Fail Criteria**:
- ✅ PASS: Clear permission errors, appropriate UI behavior
- ❌ FAIL: Confusing errors, UI allows invalid operations

## Test Data Requirements
- Board with cards in multiple lists (To Do, In Progress, Done)
- Mix of completed and incomplete tasks
- Board with custom list names for completion testing
- Test account with various permission levels (if possible)

## API Validation Points
- PUT /1/cards/{cardId} requests sent for completion changes
- Correct `idList` parameter in API requests
- Proper error handling for 403/404/429 responses
- Request rate limiting compliance

## UI/UX Validation Points
- Clear visual feedback for completion state
- Intuitive completion toggle mechanism (checkbox, button, etc.)
- Immediate optimistic updates
- Clear error states and recovery options
- Consistent completion styling across all tasks

## Performance Considerations
- Completion toggle responds within 100ms
- API requests complete within 2 seconds
- No UI blocking during API calls
- Efficient handling of multiple simultaneous completions

## Edge Cases to Test
- Very long task names with completion toggles
- Tasks with special characters in names
- Rapid completion of many tasks
- Network timeouts during completion
- Browser refresh during pending completion requests

## Notes
- Test completion behavior across different browsers
- Verify keyboard accessibility for completion toggles
- Check mobile/touch interface usability
- Ensure completion state is visually clear for color-blind users
- Test with both small and large task lists