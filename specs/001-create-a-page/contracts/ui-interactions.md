# UI Interaction Contract

## Page Structure

### Layout Requirements
- API credential inputs at the top of the page before any board display
- Simple vertical list of boards below credentials section
- Error messages positioned directly below problematic input fields
- Loading indicators during API requests

### Input Field Contract

#### API Key Field
**Element**: `<input type="text" id="api-key" />`
**Requirements**:
- Accepts alphanumeric characters only
- Validation on blur event
- Shows red border for invalid format
- Error text appears directly below field
- Placeholder: "Enter your Trello API key"

**Validation Behavior**:
- On blur: Check for non-alphanumeric characters
- If invalid: Add red border + show error text
- If valid: Remove red border + hide error text
- Error message: "Invalid characters found. Use only letters and numbers."

#### API Token Field
**Element**: `<input type="text" id="api-token" />`
**Requirements**:
- Identical behavior to API key field
- Placeholder: "Enter your Trello API token"
- Same validation rules and error handling

### Button Interactions

#### Load Boards Button
**Element**: `<button id="load-boards">Load Boards</button>`
**Behavior**:
- Enabled only when both fields have valid format
- Disabled during API request (loading state)
- Triggers API call on click
- Shows loading indicator during request

#### Refresh Button (Manual)
**Element**: `<button id="refresh-boards">Refresh</button>`
**Behavior**:
- Visible only after boards are loaded
- Re-fetches board data using stored credentials
- Shows loading state during refresh
- Maintains scroll position after refresh

### Board List Contract

#### Board Display Format
**Element**: `<div class="board-list">`
**Structure**:
```html
<div class="board-list">
  <div class="board-item" data-board-id="{{board.id}}">
    <h3 class="board-name">{{board.name}}</h3>
    <!-- Description and status not displayed per FR-009 -->
  </div>
</div>
```

**Behavior**:
- Click anywhere on board item navigates to `board.url`
- External navigation (opens in same tab)
- No additional interaction states (hover, selection)
- Simple vertical layout, no grid or columns

#### Empty State
**Message**: "No boards found. Make sure you have access to Trello boards with the provided credentials."
**Display**: When API returns empty array with 200 status

#### Loading State
**Message**: "Loading boards..."
**Display**: During API request, replaces board list content
**Spinner**: Simple text-based loading indicator (no complex animations)

### Error Display Contract

#### Input Validation Errors
**Location**: Directly below the input field with error
**Style**: Red text, smaller font than input
**Behavior**:
- Appears on blur with invalid input
- Disappears on blur with valid input
- Persists until corrected

**Error Messages**:
- Invalid format: "Invalid characters found. Use only letters and numbers."
- Empty field: No error (empty is valid until API call)

#### API Authentication Errors
**Display Method**: Browser `alert()` or `confirm()` dialog
**Trigger**: 401, 400, 429, 503, or network errors from API
**Messages**:
- 401: "Invalid API credentials. Please check your API key and token."
- 400: "Invalid credential format. Use only letters and numbers."
- 429: "Rate limit exceeded. Please wait before making another request."
- 503: "Trello service is temporarily unavailable. Please try again later."
- Network: "Connection failed. Please check your internet connection and try again."

### State Management Contract

#### Credential Persistence
**Storage**: localStorage key "trello-credentials"
**Data**: `{apiKey: string, token: string, lastUsed: string}`
**Behavior**:
- Load on page initialization
- Save on successful API authentication
- Clear on explicit user logout (if implemented)

#### Form State Preservation
**Invalid Input State**: Preserved during page session
**Valid Input State**: Preserved and stored in localStorage
**Error States**: Cleared on page refresh
**Loading States**: Memory only, not persisted

### Accessibility Requirements

#### Keyboard Navigation
- Tab order: API key → API token → Load button → Board items
- Enter key submits form (triggers Load Boards)
- Focus indicators visible on all interactive elements

#### Screen Reader Support
- Input labels properly associated with fields
- Error messages announced when displayed
- Loading states announced when activated
- Board list properly structured with headings

### Browser Compatibility
- Modern browsers only (no IE support required)
- Uses native HTML5 validation APIs
- No polyfills required for target browsers
- Graceful degradation for older browsers (basic functionality only)

This contract defines the complete UI interaction model for the Trello boards display page, ensuring consistent behavior and constitutional compliance.