# UI Validation Testing

## Overview
Manual validation scenarios for testing user interface components, forms, board display, and error popups.

## Component Testing

### Scenario 1: Credentials Form UI

**Purpose**: Validate the credentials input form behavior and appearance

**Test Steps**:
1. Load the application
2. Examine the credentials form at the top of the page
3. Test form interactions

**UI Elements to Verify**:
- [ ] Credentials form appears at top of page
- [ ] "Connect to Trello" heading is visible
- [ ] API Key input field with proper label
- [ ] Token input field with proper label
- [ ] Submit button labeled "Connect to Trello"
- [ ] Help links for getting API key and generating token

**Interaction Testing**:
- [ ] Click in API key field - cursor appears, field focused
- [ ] Click in token field - cursor appears, field focused
- [ ] Tab navigation works between fields
- [ ] Enter key in either field triggers submission
- [ ] Submit button clickable and responsive

**Visual States**:
- [ ] Normal state - fields ready for input
- [ ] Loading state - fields disabled, button shows "Validating..."
- [ ] Error state - invalid fields highlighted in red
- [ ] Success state - form may become hidden or minimized

### Scenario 2: Form Validation Visual Feedback

**Purpose**: Test visual feedback for form validation errors

**Test Cases**:

**Case 2.1: Empty Fields Submission**
- Leave both fields empty, click submit
- Expected: Visual indication of required fields

**Case 2.2: Invalid API Key Format**
- Enter `123` in API key field
- Expected: Red border or error styling on API key field

**Case 2.3: Invalid Token Format**
- Enter `abc` in token field
- Expected: Red border or error styling on token field

**Case 2.4: Real-time Validation**
- Type invalid characters in fields
- Expected: Visual feedback appears as you type

**Case 2.5: Error Clearing**
- Create error state, then enter valid input
- Expected: Error styling clears when valid input entered

### Scenario 3: Boards List Display

**Purpose**: Validate the boards list component rendering and layout

**Setup**: Use valid credentials to load boards

**UI Elements to Verify**:
- [ ] Boards list appears below credentials form
- [ ] "Your Boards (X)" heading with count
- [ ] Simple vertical list layout
- [ ] Board names clearly visible and readable
- [ ] No board descriptions visible (names only per requirements)
- [ ] Clickable appearance (cursor changes on hover)

**List Layout Testing**:
- [ ] Boards displayed in vertical list (not grid)
- [ ] Alphabetical ordering of board names
- [ ] Consistent spacing between board items
- [ ] No horizontal scrolling required
- [ ] List scrolls vertically if many boards

### Scenario 4: Board Click Navigation

**Purpose**: Test board navigation functionality

**Test Steps**:
1. Load boards successfully
2. Click on first board in list
3. Observe behavior

**Expected Behavior**:
- [ ] Board opens in new tab/window
- [ ] URL is correct Trello board URL
- [ ] Original tab/window remains open
- [ ] No JavaScript errors in console

**Keyboard Navigation**:
- [ ] Tab key highlights boards
- [ ] Enter key opens highlighted board
- [ ] Arrow keys navigate between boards (if implemented)

### Scenario 5: Loading States

**Purpose**: Validate loading indicators and states

**Test Phases**:

**Phase 5.1: Initial Load**
- Open application
- Expected: No loading indicators initially

**Phase 5.2: Credential Validation Loading**
- Enter valid credentials and submit
- Expected:
  - [ ] Submit button shows "Validating..."
  - [ ] Form fields become disabled
  - [ ] Loading indicator appears for boards list

**Phase 5.3: Boards Loading**
- During API call for boards
- Expected:
  - [ ] "Loading your boards..." message
  - [ ] Loading spinner animation
  - [ ] Form remains disabled

**Phase 5.4: Load Complete**
- After successful boards load
- Expected:
  - [ ] Loading indicators disappear
  - [ ] Boards list appears
  - [ ] Form re-enabled (or hidden)

### Scenario 6: Error Popup Display

**Purpose**: Test error popup component behavior

**Trigger Methods**:
- Invalid credentials
- Network connectivity issues
- API rate limiting
- Server errors

**Popup UI Elements**:
- [ ] Modal popup appears over main content
- [ ] Error icon (⚠️) visible
- [ ] "Error" title in popup header
- [ ] Clear error message text
- [ ] "OK" button to close popup
- [ ] "X" close button in top-right corner

**Popup Behavior**:
- [ ] Popup appears with animation
- [ ] Background is dimmed/darkened
- [ ] Popup is centered on screen
- [ ] Clicking outside popup closes it
- [ ] ESC key closes popup
- [ ] OK button closes popup
- [ ] X button closes popup

### Scenario 7: Empty States

**Purpose**: Test UI when no data is available

**Test Cases**:

**Case 7.1: No Credentials**
- Load application without stored credentials
- Expected:
  - [ ] Credentials form visible
  - [ ] No boards list shown
  - [ ] Clean, uncluttered appearance

**Case 7.2: No Boards Available**
- Authenticate with account that has no boards
- Expected:
  - [ ] "No boards found" message
  - [ ] Helpful text about creating boards
  - [ ] Link to Trello.com
  - [ ] No empty list container

**Case 7.3: All Boards Archived**
- Account with only archived boards (closed: true)
- Expected: Same as Case 7.2 (archived boards not displayed)

### Scenario 8: Responsive Layout

**Purpose**: Test layout behavior at different screen sizes

**Test Viewports**:

**Desktop (1200px+)**
- [ ] Form and boards list have appropriate margins
- [ ] Text is readable and well-spaced
- [ ] Buttons are appropriately sized

**Tablet (768px - 1199px)**
- [ ] Layout adapts to narrower width
- [ ] Touch targets are large enough
- [ ] No horizontal scrolling

**Mobile (< 768px)**
- [ ] Single column layout
- [ ] Form fields stack vertically
- [ ] Touch-friendly button sizes
- [ ] Text remains readable

### Scenario 9: Browser Compatibility

**Purpose**: Test UI across different browsers

**Browsers to Test**:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**Elements to Verify in Each Browser**:
- [ ] Form rendering and styling
- [ ] Button interactions
- [ ] Text input behavior
- [ ] Popup modal display
- [ ] CSS animations/transitions
- [ ] Font rendering and readability

### Scenario 10: Accessibility Features

**Purpose**: Validate accessibility compliance

**Keyboard Navigation**:
- [ ] Tab order is logical (form → boards → popups)
- [ ] All interactive elements focusable
- [ ] Focus indicators visible
- [ ] Enter/Space activate buttons
- [ ] ESC key closes modals

**Screen Reader Support**:
- [ ] Form labels properly associated
- [ ] Error messages announced
- [ ] Loading states announced
- [ ] Meaningful button text

**Visual Accessibility**:
- [ ] Sufficient color contrast
- [ ] Text readable at 200% zoom
- [ ] No information conveyed by color alone
- [ ] Focus indicators clearly visible

## UI Testing Checklists

### Form Component Checklist
- [ ] Proper field labels and placeholders
- [ ] Appropriate input types and validation
- [ ] Clear submission and error states
- [ ] Responsive design across screen sizes
- [ ] Keyboard and mouse interaction support

### Boards List Checklist
- [ ] Clear visual hierarchy
- [ ] Consistent spacing and alignment
- [ ] Appropriate hover and focus states
- [ ] Readable typography
- [ ] Logical information density

### Error Handling Checklist
- [ ] Clear, actionable error messages
- [ ] Consistent error popup styling
- [ ] Multiple ways to dismiss errors
- [ ] No errors block application usage
- [ ] Error recovery is straightforward

### Loading States Checklist
- [ ] Loading indicators for all async operations
- [ ] Consistent loading UI patterns
- [ ] Reasonable timeout handling
- [ ] Progressive loading where appropriate
- [ ] Clear success/completion states

## Visual Quality Standards

### Typography
- [ ] Consistent font family throughout
- [ ] Appropriate font sizes and hierarchy
- [ ] Adequate line height for readability
- [ ] Good contrast ratios

### Spacing and Layout
- [ ] Consistent margins and padding
- [ ] Proper visual grouping of elements
- [ ] Balanced whitespace usage
- [ ] Aligned elements and consistent grid

### Interactive Elements
- [ ] Clear visual affordances for clickable items
- [ ] Appropriate hover and active states
- [ ] Consistent button and link styling
- [ ] Touch-friendly target sizes (44px minimum)

### Color and Contrast
- [ ] Meet WCAG 2.1 AA contrast requirements
- [ ] Consistent color palette
- [ ] Meaningful use of color
- [ ] Support for dark/light mode preferences

## Testing Tools

### Browser DevTools
- **Elements**: Inspect HTML structure and CSS
- **Console**: Check for JavaScript errors
- **Network**: Monitor API calls and timing
- **Application**: Verify sessionStorage contents

### Accessibility Tools
- **WAVE**: Web accessibility evaluation
- **axe DevTools**: Automated accessibility testing
- **Lighthouse**: Overall quality and accessibility audit

### Responsive Testing
- **Browser DevTools Device Mode**: Test various screen sizes
- **Physical Devices**: Test on actual mobile devices
- **Browser Zoom**: Test at 200% and 400% zoom levels

## Common Issues to Check

**Layout Issues**:
- Text overflow or truncation
- Broken responsive breakpoints
- Inconsistent spacing
- Alignment problems

**Interaction Issues**:
- Non-responsive buttons or links
- Form submission failures
- Keyboard navigation problems
- Touch gesture support

**Visual Issues**:
- Poor color contrast
- Inconsistent styling
- Animation performance problems
- Font rendering issues

**Content Issues**:
- Unclear or missing labels
- Inadequate error messages
- Missing loading states
- Empty state handling