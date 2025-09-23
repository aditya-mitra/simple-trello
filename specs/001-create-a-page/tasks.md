# Tasks: Trello Boards Display Page

**Input**: Design documents from `/Users/instinct/Desktop/simple-trello/specs/001-create-a-page/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract validation task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, configuration
   → Validation: manual validation scripts per contract
   → Core: models, services, UI components
   → Integration: API, storage, logging
   → Polish: manual validation, performance, documentation
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Implementation-first approach (no TDD per constitution)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have validation scripts?
   → All entities have models?
   → All UI components implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `manual-testing/` at repository root (per constitution)
- Paths shown below follow single project structure from plan.md

## Phase 3.1: Setup
- [ ] T001 Initialize Vite project with TypeScript template using `npm create vite@latest trello-boards-display -- --template vanilla-ts`
- [ ] T002 Configure Vite settings in vite.config.ts for file:// protocol support with base: './' and browser targets
- [ ] T003 Update TypeScript configuration in tsconfig.json for browser-native compilation with isolatedModules: true
- [ ] T004 Create project directory structure: src/api/, src/ui/, src/types/, manual-testing/scenarios/

## Phase 3.2: Type Definitions and Data Models
- [ ] T005 [P] Create Board interface in src/types/trello.ts with id, name, url, desc, closed properties and validation rules
- [ ] T006 [P] Create ApiCredentials interface in src/types/auth.ts with apiKey, token, isValid, lastValidated properties
- [ ] T007 [P] Create AppState interface in src/types/state.ts with credentials, boards, loading, error, lastRefresh properties

## Phase 3.3: Core API Integration
- [ ] T008 Create Trello API service in src/api/trello.ts with fetchBoards function implementing GET /1/members/me/boards
- [ ] T009 Add request logging functionality in src/api/logger.ts per constitutional requirement with timestamp, method, URL, status, responseTime
- [ ] T010 Add error handling in src/api/error-handler.ts with popup dialogs for 401, 429, 403, 500, and network errors
- [ ] T011 Add credential validation in src/api/auth-validator.ts with 32-char hex apiKey and 64-char hex token validation

## Phase 3.4: UI Components and State Management
- [ ] T012 [P] Create credentials input form in src/ui/credentials-form.ts for API key and token entry at page top
- [ ] T013 [P] Create boards list component in src/ui/boards-list.ts for simple vertical list display with click navigation
- [ ] T014 [P] Create error popup component in src/ui/error-popup.ts for authentication failure messages per clarifications
- [ ] T015 Create application state manager in src/ui/app-state.ts for managing credentials, boards, loading, and error states
- [ ] T016 Create main application entry point in src/main.ts integrating all components with sessionStorage persistence

## Phase 3.5: Storage and Persistence
- [ ] T017 Implement credential persistence in src/api/storage.ts using sessionStorage with security constraints (no logging, clear on errors)
- [ ] T018 Add automatic credential loading on application startup in src/main.ts with validation and error handling

## Phase 3.6: Manual Validation Scripts
- [ ] T019 [P] Create API validation script in manual-testing/scenarios/api-validation.md with curl commands for /1/members/me/boards endpoint testing
- [ ] T020 [P] Create authentication validation script in manual-testing/scenarios/auth-validation.md for testing valid/invalid credential scenarios
- [ ] T021 [P] Create UI validation script in manual-testing/scenarios/ui-validation.md for testing input forms, board display, and error popups
- [ ] T022 [P] Create end-to-end validation script in manual-testing/scenarios/e2e-validation.md following quickstart.md test scenarios

## Phase 3.7: Integration and Polish
- [ ] T023 Integrate all components in index.html with proper HTML structure for credentials form and boards list display
- [ ] T024 Add basic CSS styling in src/styles/main.css for simple vertical list layout per clarifications (board names only)
- [ ] T025 Implement page refresh functionality for manual board data refresh per constitutional requirement
- [ ] T026 Add console logging for all API requests per constitutional requirement (no sensitive data logging)
- [ ] T027 Test production build with `npm run build` and verify file:// protocol compatibility
- [ ] T028 Create deployment documentation in manual-testing/scenarios/deployment-validation.md for static hosting and local file usage

## Dependencies
- Setup tasks (T001-T004) must complete before any development tasks
- Type definitions (T005-T007) can run in parallel and must complete before implementation tasks
- API service (T008) blocks state management (T015) and main entry (T016)
- UI components (T012-T014) can run in parallel but must complete before integration (T023)
- Manual validation scripts (T019-T022) can run in parallel with implementation tasks
- Integration tasks (T023-T028) depend on core implementation completion

## Parallel Execution Examples

### Phase 3.2 - Type Definitions (can run simultaneously):
```
Task: "Create Board interface in src/types/trello.ts with id, name, url, desc, closed properties and validation rules"
Task: "Create ApiCredentials interface in src/types/auth.ts with apiKey, token, isValid, lastValidated properties"
Task: "Create AppState interface in src/types/state.ts with credentials, boards, loading, error, lastRefresh properties"
```

### Phase 3.4 - UI Components (can run simultaneously):
```
Task: "Create credentials input form in src/ui/credentials-form.ts for API key and token entry at page top"
Task: "Create boards list component in src/ui/boards-list.ts for simple vertical list display with click navigation"
Task: "Create error popup component in src/ui/error-popup.ts for authentication failure messages per clarifications"
```

### Phase 3.6 - Validation Scripts (can run simultaneously):
```
Task: "Create API validation script in manual-testing/scenarios/api-validation.md with curl commands for /1/members/me/boards endpoint testing"
Task: "Create authentication validation script in manual-testing/scenarios/auth-validation.md for testing valid/invalid credential scenarios"
Task: "Create UI validation script in manual-testing/scenarios/ui-validation.md for testing input forms, board display, and error popups"
Task: "Create end-to-end validation script in manual-testing/scenarios/e2e-validation.md following quickstart.md test scenarios"
```

## Notes
- [P] tasks = different files, no dependencies, can run in parallel
- Follow constitutional principles: TypeScript-first, no automated testing/linting, browser-first architecture
- Manual validation replaces automated testing per constitutional requirements
- All tasks include specific file paths for clarity
- Tasks ordered by dependency requirements: setup → types → core → UI → integration → validation
- Commit after completing each phase for incremental progress tracking

## Task Generation Rules Applied
1. **From Contracts**: trello-boards-api.md → T019 API validation script task [P]
2. **From Data Model**: Board, ApiCredentials, AppState entities → T005-T007 model creation tasks [P]
3. **From User Stories**: Authentication, board display, error handling → T020-T022 validation tasks [P]
4. **From Technical Requirements**: Vite setup, TypeScript config, browser compatibility → T001-T004 setup tasks

## Validation Checklist
- [x] All contracts have corresponding validation scripts (T019-T022)
- [x] All entities have TypeScript interface tasks (T005-T007)
- [x] Implementation-first approach follows constitutional requirements
- [x] Parallel tasks are truly independent (different files, no shared dependencies)
- [x] Each task specifies exact file path and clear deliverable
- [x] No task modifies same file as another [P] task
- [x] Manual validation approach replaces automated testing per constitution