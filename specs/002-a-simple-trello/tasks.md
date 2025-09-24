# Tasks: Simple Trello Todo List

**Input**: Design documents from `/specs/002-a-simple-trello/`
**Prerequisites**: plan.md (✓), research.md (✓), data-model.md (✓), contracts/ (✓)

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Found: TypeScript 5.x + Vite, frontend-only browser application
   → Extract: tech stack (TypeScript/Vite), libraries (Trello API), structure (single project)
2. Load optional design documents:
   → data-model.md: Extract entities (TodoItem, BoardSelection, TaskStatus) → model tasks
   → contracts/: Trello API endpoints → contract test tasks
   → research.md: Extract decisions (Vite dev server, localStorage) → setup tasks
3. Generate tasks by category:
   → Setup: project init, TypeScript/Vite config, dependencies
   → Tests: API contract tests, integration validation scenarios
   → Core: models (TypeScript interfaces), services (API client), UI components
   → Integration: localStorage persistence, error handling, pagination
   → Polish: manual validation, performance optimization, cleanup
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Manual tests for validation (no automated testing per constitution)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have validation tests? ✓
   → All entities have TypeScript interfaces? ✓
   → All UI features implemented? ✓
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `manual-testing/` at repository root
- Frontend-only browser application per plan.md structure

## Phase 3.1: Setup
- [x] T001 Create project structure with src/, manual-testing/, and dist/ directories
- [x] T002 Initialize TypeScript project with package.json, tsconfig.json, and Vite configuration
- [x] T003 [P] Install dependencies: vite, typescript, and dev server packages

## Phase 3.2: Manual Test Scripts (Constitutional Compliance)
**NOTE: Manual testing only per constitution - no automated tests**
- [x] T004 [P] Create Trello API validation script in manual-testing/api-validation.md
- [x] T005 [P] Create board selection validation scenario in manual-testing/board-selection.md
- [x] T006 [P] Create task display validation scenario in manual-testing/task-display.md
- [x] T007 [P] Create task completion validation scenario in manual-testing/task-completion.md
- [x] T008 [P] Create error handling validation scenario in manual-testing/error-handling.md
- [x] T009 [P] Create pagination validation scenario in manual-testing/pagination.md

## Phase 3.3: Core Implementation
- [x] T010 [P] TodoItem TypeScript interface in src/models/todo-item.ts
- [x] T011 [P] BoardSelection TypeScript interface in src/models/board-selection.ts
- [x] T012 [P] TaskStatus TypeScript interface in src/models/task-status.ts
- [x] T013 [P] TrelloApiClient service class in src/services/trello-api-client.ts
- [x] T014 [P] StorageService for localStorage operations in src/services/storage-service.ts
- [x] T015 Main application HTML template in src/index.html
- [x] T016 Main application TypeScript entry point in src/main.ts
- [x] T017 TodoListComponent for task display and interaction in src/components/todo-list.ts
- [x] T018 BoardSelectorComponent for board selection UI in src/components/board-selector.ts
- [x] T019 ErrorHandlerComponent for error display and retry in src/components/error-handler.ts

## Phase 3.4: Integration Features
- [x] T020 API authentication and credential management in src/services/auth-service.ts
- [x] T021 Task completion sync with Trello API (move cards between lists)
- [x] T022 Empty board state handling ("No tasks found" message)
- [x] T023 Manual refresh functionality with button and API sync
- [x] T024 Pagination implementation ("Load more" button for 50+ tasks)
- [x] T025 Error handling with user-friendly messages and retry mechanism

## Phase 3.5: Polish & Validation
- [x] T026 [P] CSS styling for clean, responsive todo list interface in src/styles.css
- [x] T027 [P] Performance optimization for 50+ task scrolling and loading
- [x] T028 [P] Browser compatibility testing (Chrome, Firefox, Safari, Edge)
- [x] T029 [P] File:// protocol compatibility for local deployment
- [x] T030 [P] Execute manual validation scenarios from quickstart.md
- [x] T031 Code cleanup, remove console logs, and finalize production build

## Dependencies
- Setup (T001-T003) before all other phases
- Manual test scripts (T004-T009) before implementation (T010-T031)
- Models (T010-T012) before services (T013-T014)
- Services before components (T017-T019)
- Core components before integration features (T020-T025)
- Integration before polish (T026-T031)

## Specific Blocking Dependencies
- T013 (TrelloApiClient) blocks T020, T021, T023
- T014 (StorageService) blocks T020, T022
- T016 (main.ts) blocks T017, T018, T019
- T021 (task completion) blocks T024 (pagination)
- T025 (error handling) blocks T030 (validation)

## Parallel Example Groups
```
# Launch T004-T009 together (manual test scripts):
Task: "Create Trello API validation script in manual-testing/api-validation.md"
Task: "Create board selection validation scenario in manual-testing/board-selection.md"
Task: "Create task display validation scenario in manual-testing/task-display.md"
Task: "Create task completion validation scenario in manual-testing/task-completion.md"
Task: "Create error handling validation scenario in manual-testing/error-handling.md"
Task: "Create pagination validation scenario in manual-testing/pagination.md"

# Launch T010-T012 together (TypeScript interfaces):
Task: "TodoItem TypeScript interface in src/models/todo-item.ts"
Task: "BoardSelection TypeScript interface in src/models/board-selection.ts"
Task: "TaskStatus TypeScript interface in src/models/task-status.ts"

# Launch T013-T014 together (service classes):
Task: "TrelloApiClient service class in src/services/trello-api-client.ts"
Task: "StorageService for localStorage operations in src/services/storage-service.ts"

# Launch T026-T029 together (polish tasks):
Task: "CSS styling for clean, responsive todo list interface in src/styles.css"
Task: "Performance optimization for 50+ task scrolling and loading"
Task: "Browser compatibility testing (Chrome, Firefox, Safari, Edge)"
Task: "File:// protocol compatibility for local deployment"
```

## Notes
- [P] tasks = different files, no dependencies
- Manual testing only (constitutional requirement)
- Frontend-only architecture (no backend/server code)
- Commit after each task completion
- Avoid: automated testing, complex build processes, backend services

## Validation Checklist
*GATE: Applied during task generation*

- [x] All API contracts have corresponding manual validation scripts
- [x] All entities have TypeScript interface tasks
- [x] All manual test scripts come before implementation
- [x] Parallel tasks truly independent (different files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Constitutional compliance verified (manual testing only)

## Implementation Notes

### From Contracts Analysis
- Trello API endpoints: User boards, board cards, card updates, board lists
- Authentication: API key + token stored in localStorage
- Error handling: Network failures, rate limits, authentication issues
- Rate limiting: 300 requests/10s per token, client-side throttling

### From Data Model Analysis
- Three core entities: TodoItem, BoardSelection, TaskStatus
- State transitions: pending ↔ completed for task completion
- Storage schema: localStorage keys for API credentials, board selection, task cache
- Validation rules: non-empty IDs, string length limits, status consistency

### From Research Analysis
- Technology decisions: Vanilla TypeScript + Vite, no framework overhead
- Development workflow: Vite dev server, manual browser testing, static deployment
- API client architecture: fetch-based, Promise/async-await, error boundaries
- UI strategy: DOM manipulation, simple CSS, no component libraries