# Research: Trello Boards Display Page

## Overview
Research findings for implementing a browser-based Trello boards display page using Vite and TypeScript with direct API integration.

## Technology Decisions

### Vite + TypeScript Setup

**Decision**: Use `npm create vite@latest -- --template vanilla-ts` with minimal configuration

**Rationale**:
- Provides fastest development experience with <50ms hot reloading
- Built-in TypeScript support with esbuild transpilation (20-30x faster than tsc)
- Minimal overhead aligns with proof-of-concept focus
- Works with file:// protocol when configured with `base: './'`

**Alternatives considered**:
- Manual setup from scratch (too much boilerplate)
- Framework-based templates like React/Vue (unnecessary complexity)
- Webpack or other bundlers (slower development experience)

### Trello API Integration

**Decision**: Direct API calls to `https://api.trello.com/1/members/me/boards` using fetch with URL parameter authentication

**Rationale**:
- Eliminates need for backend proxy per constitutional requirements
- API Key + Token authentication via URL parameters avoids CORS credential issues
- Direct API access provides fastest implementation path
- Rate limits (300 req/10sec) sufficient for single-user application

**Alternatives considered**:
- Trello client.js library (adds unnecessary abstraction for simple use case)
- Backend proxy server (violates frontend-only constitution)
- CORS proxy services (security risk and external dependency)

### Authentication & Security

**Decision**: localStorage for token persistence per technical context requirements

**Rationale**:
- Technical context specifies "Browser localStorage (for API credentials persistence)"
- Provides convenient persistence across browser sessions for proof-of-concept usage
- Simple key-value storage sufficient for API key/token pairs
- Aligns with constitutional browser-native storage requirements

**Alternatives considered**:
- sessionStorage (rejected due to session-only persistence limiting user convenience)
- In-memory only (poor user experience with frequent re-auth)
- No token storage (forces re-authentication on every page load)

### Error Handling Strategy

**Decision**: Comprehensive error handling with user-friendly popup dialogs for authentication failures

**Rationale**:
- Matches clarification requirement for popup error display
- Handles common scenarios: 401 (invalid token), 429 (rate limit), 403 (permissions)
- Provides actionable error messages for users
- Graceful degradation when API unavailable

**Alternatives considered**:
- Silent error handling (poor user experience)
- Generic error messages (less helpful for troubleshooting)
- Console-only error logging (not user-visible)

## Architecture Decisions

### Project Structure

**Decision**: Single-page application with minimal file structure

```
src/
├── main.ts          # Entry point and initialization
├── api/
│   └── trello.ts    # Trello API integration layer
├── ui/
│   └── boards.ts    # Board display and interaction logic
└── types/
    └── trello.ts    # TypeScript type definitions
```

**Rationale**:
- Aligns with constitutional simplicity requirements
- Clear separation of concerns without over-engineering
- Easy to understand and modify for proof-of-concept
- Minimal abstraction layers

**Alternatives considered**:
- Complex module architecture (violates simplicity principle)
- Single-file implementation (harder to maintain as features grow)
- Framework-like folder structure (unnecessary for simple application)

## Implementation Approach

### Development Workflow

**Decision**: Standard Vite development workflow with manual testing

**Rationale**:
- `npm run dev` for development with hot reload
- `npm run build` for production static files
- `npm run preview` for testing production builds locally
- Manual browser testing per constitutional requirements

### API Request Flow

**Decision**: Direct fetch calls with comprehensive error handling and logging

```typescript
// Pseudo-code approach
async function fetchBoards(apiKey: string, token: string): Promise<Board[]> {
  const url = `https://api.trello.com/1/members/me/boards?key=${apiKey}&token=${token}&fields=id,name,url`;

  // Log request per constitutional requirement
  console.log(`API Request: ${new Date().toISOString()} GET ${url}`);

  const response = await fetch(url);

  // Handle errors with user-friendly messages
  if (!response.ok) {
    if (response.status === 401) {
      showErrorPopup('Invalid API credentials. Please check your API key and token.');
    }
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

**Rationale**:
- Matches constitutional logging requirements
- Provides user feedback for authentication issues
- Simple implementation without abstraction layers
- Easy to debug and modify

## Next Steps

Based on this research, Phase 1 will focus on:
1. Creating data models for Board entities
2. Defining UI interaction contracts
3. Establishing manual validation procedures
4. Building quickstart guide for setup and usage

All decisions align with the constitutional principles of simplicity, browser-first architecture, and TypeScript-first implementation.