# Authentication Validation Testing

## Overview
Manual validation scenarios for testing credential authentication, format validation, and error handling.

## Test Scenarios

### Scenario 1: Valid Credential Format Validation

**Purpose**: Test client-side credential format validation

**Test Steps**:
1. Open the application
2. Enter valid API key (32 hex characters)
3. Enter valid token (64 hex characters)
4. Submit credentials

**Valid API Key Format**: `abcdef0123456789abcdef0123456789` (32 hex chars)
**Valid Token Format**: `abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789` (64 hex chars)

**Expected Behavior**:
- [ ] No format validation errors
- [ ] API call is attempted
- [ ] Loading indicator appears
- [ ] Console shows API request log

### Scenario 2: Invalid API Key Format

**Purpose**: Test client-side validation of malformed API keys

**Test Cases**:

**Case 2.1: Too Short API Key**
- Input: `abc123` (6 characters)
- Expected: Format validation error before API call

**Case 2.2: Too Long API Key**
- Input: `abcdef0123456789abcdef0123456789extra` (37 characters)
- Expected: Format validation error before API call

**Case 2.3: Non-Hex API Key**
- Input: `ghijklmnopqrstuvwxyzghijklmnopqr` (32 chars, invalid hex)
- Expected: Format validation error before API call

**Case 2.4: Empty API Key**
- Input: `` (empty string)
- Expected: Format validation error before API call

### Scenario 3: Invalid Token Format

**Purpose**: Test client-side validation of malformed tokens

**Test Cases**:

**Case 3.1: Too Short Token**
- Input: `abcdef0123456789` (16 characters)
- Expected: Format validation error before API call

**Case 3.2: Too Long Token**
- Input: `abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789extra` (69 chars)
- Expected: Format validation error before API call

**Case 3.3: Non-Hex Token**
- Input: `ghijklmnopqrstuvwxyzghijklmnopqrstuvwxyzghijklmnopqrstuvwxyz1234` (64 chars, invalid hex)
- Expected: Format validation error before API call

**Case 3.4: Empty Token**
- Input: `` (empty string)
- Expected: Format validation error before API call

### Scenario 4: Valid Format, Invalid Credentials

**Purpose**: Test API-level authentication with correctly formatted but invalid credentials

**Test Steps**:
1. Use correctly formatted API key: `00000000000000000000000000000000`
2. Use correctly formatted token: `0000000000000000000000000000000000000000000000000000000000000000`
3. Submit credentials

**Expected Behavior**:
- [ ] Client-side format validation passes
- [ ] API call is made
- [ ] 401 Unauthorized response received
- [ ] Error popup displays "Invalid API credentials" message
- [ ] Credentials are cleared from form
- [ ] No credentials stored in sessionStorage

### Scenario 5: Expired Token Test

**Purpose**: Test behavior with expired authorization token

**Setup**: Use valid API key with expired token (create token, wait for expiration, or use known expired token)

**Expected Behavior**:
- [ ] API returns 401 Unauthorized
- [ ] Error popup shows authentication failure
- [ ] User prompted to re-enter credentials
- [ ] Old credentials cleared from storage

### Scenario 6: Credential Storage and Retrieval

**Purpose**: Test sessionStorage persistence of valid credentials

**Test Steps**:
1. Enter valid credentials
2. Successfully authenticate and load boards
3. Refresh the page (F5 or Ctrl+R)
4. Observe behavior on page reload

**Expected Behavior**:
- [ ] Credentials are stored in sessionStorage after successful auth
- [ ] On page refresh, credentials are loaded automatically
- [ ] Boards are loaded without re-entering credentials
- [ ] sessionStorage contains no sensitive data in plain text

### Scenario 7: Credential Clearing on Error

**Purpose**: Test security cleanup on authentication failures

**Test Steps**:
1. Store valid credentials (complete Scenario 6)
2. Manually modify stored credentials in sessionStorage to invalid values
3. Refresh the page

**Expected Behavior**:
- [ ] Invalid stored credentials are detected
- [ ] Storage is cleared automatically
- [ ] User prompted to re-enter credentials
- [ ] No error loops or crashes

### Scenario 8: SessionStorage vs LocalStorage

**Purpose**: Verify credentials are stored in sessionStorage only

**Test Steps**:
1. Successfully authenticate
2. Open browser DevTools
3. Check Application/Storage tab
4. Compare sessionStorage vs localStorage

**Expected Behavior**:
- [ ] Credentials present in sessionStorage
- [ ] No credentials in localStorage
- [ ] sessionStorage cleared when tab is closed
- [ ] Credentials not shared across browser tabs

### Scenario 9: Cross-Tab Credential Isolation

**Purpose**: Verify sessionStorage isolation across tabs

**Test Steps**:
1. Authenticate in first tab
2. Open application in new tab
3. Check if credentials are shared

**Expected Behavior**:
- [ ] Second tab has no stored credentials
- [ ] Second tab prompts for credentials
- [ ] Credentials are isolated per tab session

### Scenario 10: Browser Security Features

**Purpose**: Test interaction with browser security features

**Test Cases**:

**Case 10.1: Incognito/Private Mode**
- Test authentication in private browsing mode
- Expected: Normal functionality, no long-term persistence

**Case 10.2: Browser Storage Disabled**
- Disable sessionStorage in browser settings
- Expected: Graceful fallback, memory-only storage

## Validation Checklists

### Format Validation Checklist
- [ ] API key must be exactly 32 characters
- [ ] API key must be hexadecimal (0-9, a-f, A-F)
- [ ] Token must be exactly 64 characters
- [ ] Token must be hexadecimal (0-9, a-f, A-F)
- [ ] Validation occurs before API call
- [ ] Clear error messages for format issues

### Authentication Flow Checklist
- [ ] Valid credentials trigger API call
- [ ] Invalid credentials show appropriate errors
- [ ] Network errors handled gracefully
- [ ] Loading states displayed during auth
- [ ] Success/failure feedback is immediate
- [ ] No sensitive data logged to console

### Storage Security Checklist
- [ ] Credentials stored in sessionStorage only
- [ ] No plain text sensitive data in storage
- [ ] Storage cleared on authentication errors
- [ ] Storage isolated per browser tab
- [ ] No credentials in localStorage
- [ ] Storage cleared when tab closes

### Error Handling Checklist
- [ ] 401 errors show "Invalid credentials" message
- [ ] Network errors show connection failure message
- [ ] Format errors show specific validation messages
- [ ] Error popups are dismissible
- [ ] Errors don't crash the application
- [ ] User can retry after errors

## Test Data

### Valid Test Credentials
Use your own Trello API credentials for testing:
- Get API key from: https://trello.com/power-ups/admin
- Generate token from: https://trello.com/1/authorize

### Invalid Test Data

**Malformed API Keys**:
- `123` (too short)
- `abcdefghijklmnopqrstuvwxyz123456` (invalid chars)
- `abcdef0123456789abcdef0123456789abcdef` (too long)

**Malformed Tokens**:
- `abcdef0123456789` (too short)
- `ghijklmnopqrstuvwxyzghijklmnopqrstuvwxyzghijklmnopqrstuvwxyz1234` (invalid chars)
- `abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef` (too long)

### Browser DevTools Commands

**Check sessionStorage**:
```javascript
console.log(sessionStorage.getItem('trello_api_credentials'));
```

**Clear sessionStorage**:
```javascript
sessionStorage.clear();
```

**Verify storage isolation**:
```javascript
// Run in different tabs
console.log('Tab storage:', Object.keys(sessionStorage));
```

## Common Issues and Solutions

**Issue**: Credentials not being stored
**Solution**: Check browser privacy settings, verify sessionStorage support

**Issue**: Format validation not working
**Solution**: Verify regex patterns match expected formats

**Issue**: API calls succeeding with invalid format
**Solution**: Check client-side validation is running before API call

**Issue**: Credentials persisting after browser close
**Solution**: Verify sessionStorage (not localStorage) is being used

**Issue**: Error popups not showing
**Solution**: Check error handling chain and popup component integration