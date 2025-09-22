# Quickstart Guide: Simplified Trello Todo List Viewer

## Overview
This quickstart guide validates the core user scenarios through manual testing steps. Execute these tests after implementation to ensure all functional requirements are met.

## Prerequisites
- Trello account with at least one board containing cards
- Valid Trello API key configured in environment
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Mobile device or browser developer tools for mobile testing

## Test Environment Setup

### 1. API Configuration
```bash
# Set Trello API key (replace with actual key)
export TRELLO_API_KEY="your_trello_api_key_here"
export TRELLO_BOARD_ID="hardcoded_board_id_here"
```

### 2. Test User Setup
- Use a test Trello account with known username
- Ensure the hardcoded board exists and contains test cards
- Verify test board has cards with various states:
  - Cards with due dates (some overdue, some upcoming)
  - Cards with checklists (some complete, some incomplete)
  - Cards with labels and descriptions
  - At least one archived card

## Core User Journey Tests

### Test 1: First-Time User Experience
**Scenario**: New user visits app for the first time

**Steps**:
1. Open application in private/incognito browser window
2. Navigate to the home page
3. Verify username prompt is displayed
4. Enter valid Trello username
5. Submit username form

**Expected Results**:
- ✅ Username input form is prominently displayed
- ✅ Form validation prevents empty submissions
- ✅ Loading indicator appears during data fetch
- ✅ Todos load and display in simplified list format
- ✅ Username is stored for future visits

**Acceptance Criteria Validated**:
- FR-001: System prompts for username when not stored
- FR-002: Username persisted in browser storage
- FR-003: Tasks retrieved and displayed for user
- FR-004: Tasks presented in simplified todo list format

### Test 2: Returning User Experience
**Scenario**: User returns after storing username

**Steps**:
1. Complete Test 1 first
2. Refresh the page
3. Close and reopen browser tab
4. Navigate back to application

**Expected Results**:
- ✅ No username prompt displayed
- ✅ Todos load automatically using stored username
- ✅ Same todo data displays consistently

**Acceptance Criteria Validated**:
- FR-002: Username persistence across sessions
- FR-005: Consistent todo display throughout app

### Test 3: Todo Display and Information
**Scenario**: User views detailed todo information

**Steps**:
1. Load application with test user
2. Examine each todo item in the list
3. Verify all todo information is displayed
4. Check various todo states (complete, overdue, etc.)

**Expected Results**:
- ✅ Todo name/title clearly displayed
- ✅ Description shown (truncated if long)
- ✅ Due dates displayed with proper formatting
- ✅ Overdue items visually highlighted
- ✅ Checklist items shown as text summary
- ✅ Labels displayed with colors/names
- ✅ Completion status clearly indicated

**Acceptance Criteria Validated**:
- FR-004: Simplified format preserves all task information
- FR-008: Display name, description, due dates, checklists

### Test 4: Todo Editing and Completion
**Scenario**: User interacts with todos

**Steps**:
1. Click/tap on a todo to mark complete
2. Edit todo name by clicking edit button
3. Change todo description
4. Mark checklist items complete
5. Archive a todo

**Expected Results**:
- ✅ Todo completion toggles correctly
- ✅ Edited name saves and displays
- ✅ Description changes persist
- ✅ Checklist items update state
- ✅ Archived todos removed from main view
- ✅ Changes sync with Trello

**Acceptance Criteria Validated**:
- FR-006: Users can view, edit, and mark complete

### Test 5: Error Handling
**Scenario**: System handles various error conditions

**Steps**:
1. Enter non-existent Trello username
2. Disconnect internet during loading
3. Use invalid/expired API key
4. Try to load user with no accessible boards

**Expected Results**:
- ✅ Clear error message for invalid username
- ✅ Network error notification displayed
- ✅ API authentication error handled gracefully
- ✅ Empty state shown for users with no boards
- ✅ Users can retry failed operations

**Acceptance Criteria Validated**:
- FR-010: System handles errors with user notifications

## Mobile-First Design Tests

### Test 6: Mobile Responsiveness
**Scenario**: Application works on mobile devices

**Mobile Device Testing**:
1. Test on physical mobile device (iOS/Android)
2. Use browser developer tools to simulate mobile
3. Test at 320px width (minimum supported)
4. Test at various breakpoints (375px, 414px, 768px)

**Expected Results**:
- ✅ Layout adapts to small screens
- ✅ Touch targets are minimum 44px
- ✅ Text remains readable at all sizes
- ✅ No horizontal scrolling required
- ✅ Navigation is thumb-friendly
- ✅ Form inputs work with mobile keyboards

### Test 7: Touch Interaction
**Scenario**: Touch interactions work properly

**Steps**:
1. Use touch device or browser touch simulation
2. Tap to complete todos
3. Swipe gestures (if implemented)
4. Pinch-to-zoom handling
5. Long press interactions

**Expected Results**:
- ✅ All tap targets respond correctly
- ✅ No accidental activations
- ✅ Touch feedback provided
- ✅ Scrolling is smooth
- ✅ Zoom doesn't break layout

## Performance Tests

### Test 8: Core Web Vitals
**Scenario**: Application meets performance standards

**Steps**:
1. Open browser developer tools
2. Navigate to Lighthouse tab
3. Run performance audit
4. Test with slow 3G network throttling
5. Test with large number of todos (50+)

**Expected Results**:
- ✅ Lighthouse Performance score > 90
- ✅ LCP (Largest Contentful Paint) < 2.5s
- ✅ FID (First Input Delay) < 100ms
- ✅ CLS (Cumulative Layout Shift) < 0.1
- ✅ Application loads on slow networks
- ✅ Large todo lists remain performant

## Accessibility Tests

### Test 9: Keyboard Navigation
**Scenario**: Application is fully keyboard accessible

**Steps**:
1. Navigate using only keyboard (Tab, Enter, Space, Arrow keys)
2. Test screen reader compatibility
3. Verify focus indicators
4. Check color contrast ratios

**Expected Results**:
- ✅ All interactive elements keyboard accessible
- ✅ Logical tab order maintained
- ✅ Focus indicators clearly visible
- ✅ Screen reader announcements correct
- ✅ ARIA labels properly implemented
- ✅ Color contrast meets WCAG AA standards

## Integration Tests

### Test 10: Trello API Integration
**Scenario**: Data synchronization with Trello

**Steps**:
1. Make changes in application
2. Verify changes appear in Trello web/mobile app
3. Make changes in Trello
4. Refresh application to see updates
5. Test API rate limiting behavior

**Expected Results**:
- ✅ Changes sync to Trello correctly
- ✅ Trello changes reflected in app
- ✅ API errors handled gracefully
- ✅ Rate limiting doesn't break app
- ✅ Data consistency maintained

## Success Criteria
All tests must pass with ✅ status before considering the feature complete. Any ❌ failures require fixes before deployment.

## Troubleshooting

### Common Issues
- **Username not accepted**: Verify user exists and has public boards
- **Todos not loading**: Check API key configuration and board access
- **Mobile layout broken**: Test CSS breakpoints and viewport meta tag
- **Performance issues**: Check bundle size and image optimization
- **Accessibility failures**: Validate ARIA labels and keyboard navigation

### Debug Information
- Browser console for JavaScript errors
- Network tab for API request/response inspection
- Lighthouse for performance bottlenecks
- Browser accessibility tools for WCAG compliance