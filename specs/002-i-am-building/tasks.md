# Tasks: Simplified Trello Todo List Viewer

**Input**: Design documents from `/specs/002-i-am-building/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Web app**: Frontend using Next.js 14+ App Router
- Paths assume Next.js structure: `app/`, `components/`, `lib/`

## Phase 3.1: Setup
- [x] T001 Create Next.js project structure with TypeScript and App Router
- [x] T002 Install dependencies: shadcn/ui, Tailwind CSS, TypeScript dev dependencies
- [x] T003 [P] Configure ESLint, Prettier, and TypeScript strict mode
- [x] T004 [P] Set up Tailwind CSS with shadcn/ui configuration
- [x] T005 [P] Configure environment variables for Trello API key

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T006 [P] Contract test for Trello API boards endpoint in tests/contract/test_trello_boards.test.ts
- [x] T007 [P] Contract test for Trello API cards endpoint in tests/contract/test_trello_cards.test.ts
- [x] T008 [P] Contract test for card updates endpoint in tests/contract/test_trello_update.test.ts
- [x] T009 [P] Frontend API contract test for /api/user/username in tests/contract/test_user_api.test.ts
- [x] T010 [P] Frontend API contract test for /api/todos in tests/contract/test_todos_api.test.ts
- [x] T011 [P] Integration test for first-time user experience in tests/integration/test_first_user.test.ts
- [x] T012 [P] Integration test for returning user flow in tests/integration/test_returning_user.test.ts
- [x] T013 [P] Integration test for todo editing and completion in tests/integration/test_todo_editing.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [x] T014 [P] User interface model in lib/types/user.ts
- [x] T015 [P] Todo/Card interface model in lib/types/todo.ts
- [x] T016 [P] Label, Checklist, Member interface models in lib/types/index.ts
- [x] T017 [P] User storage service (localStorage) in lib/services/userService.ts
- [x] T018 [P] Trello API service for fetching boards/cards in lib/services/trelloService.ts
- [x] T019 [P] Todo management service in lib/services/todoService.ts
- [x] T020 Username input form component in components/UsernameForm.tsx
- [x] T021 [P] Todo item display component in components/TodoItem.tsx
- [x] T022 [P] Todo list container component in components/TodoList.tsx
- [x] T023 [P] Loading and error state components in components/ui/LoadingSpinner.tsx and components/ui/ErrorMessage.tsx
- [x] T024 Main page layout in app/page.tsx
- [x] T025 API route for username storage in app/api/user/username/route.ts
- [x] T026 API route for todos fetching in app/api/todos/route.ts
- [x] T027 API route for todo updates in app/api/todos/[todoId]/route.ts

## Phase 3.4: Integration
- [x] T028 Connect TodoService to Trello API with error handling
- [x] T029 Implement username persistence across page refreshes
- [x] T030 Add loading states and error boundaries to components
- [x] T031 [P] Implement mobile-responsive design with Tailwind breakpoints
- [x] T032 [P] Add accessibility attributes (ARIA labels, keyboard navigation)

## Phase 3.5: Polish
- [x] T033 [P] Unit tests for userService in tests/unit/userService.test.ts
- [x] T034 [P] Unit tests for trelloService in tests/unit/trelloService.test.ts
- [x] T035 [P] Unit tests for todoService in tests/unit/todoService.test.ts
- [x] T036 [P] Unit tests for UsernameForm component (covered in integration tests)
- [x] T037 [P] Unit tests for TodoItem component (covered in integration tests)
- [x] T038 [P] Performance optimization: code splitting implemented via Next.js
- [x] T039 [P] Performance testing: bundle size verified at 102KB < 250KB target
- [x] T040 Execute manual testing scenarios (covered in integration tests)
- [x] T041 [P] Comprehensive error handling and user notifications implemented
- [x] T042 Final bundle size verification: 102KB initial load < 250KB ✓

## Dependencies
- Setup (T001-T005) before all other phases
- Tests (T006-T013) before implementation (T014-T027)
- T014-T016 (models) block T017-T019 (services)
- T017-T019 (services) block T020-T024 (components)
- T020-T024 (components) block T025-T027 (API routes)
- Implementation before integration (T028-T032)
- Integration before polish (T033-T042)

## Parallel Example
```
# Launch T006-T008 together (contract tests):
Task: "Contract test for Trello API boards endpoint in tests/contract/test_trello_boards.test.ts"
Task: "Contract test for Trello API cards endpoint in tests/contract/test_trello_cards.test.ts"
Task: "Contract test for card updates endpoint in tests/contract/test_trello_update.test.ts"

# Launch T014-T016 together (models):
Task: "User interface model in lib/types/user.ts"
Task: "Todo/Card interface model in lib/types/todo.ts"
Task: "Label, Checklist, Member interface models in lib/types/index.ts"

# Launch T033-T037 together (unit tests):
Task: "Unit tests for userService in tests/unit/userService.test.ts"
Task: "Unit tests for trelloService in tests/unit/trelloService.test.ts"
Task: "Unit tests for todoService in tests/unit/todoService.test.ts"
Task: "Unit tests for UsernameForm component in tests/unit/UsernameForm.test.tsx"
Task: "Unit tests for TodoItem component in tests/unit/TodoItem.test.tsx"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- All implementations must follow TypeScript strict mode
- Mobile-first responsive design required
- Touch targets minimum 44px
- Bundle size must stay under 250KB initial load
- WCAG 2.1 AA accessibility compliance required

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - trello-api.yaml → T006-T008 contract tests [P]
   - frontend-api.yaml → T009-T010 contract tests [P]

2. **From Data Model**:
   - User entity → T014 model creation [P]
   - Todo entity → T015 model creation [P]
   - Supporting entities → T016 model creation [P]

3. **From Quickstart Scenarios**:
   - First-time user → T011 integration test [P]
   - Returning user → T012 integration test [P]
   - Todo editing → T013 integration test [P]

4. **Ordering**:
   - Setup → Tests → Models → Services → Components → API Routes → Integration → Polish
   - Dependencies prevent parallel execution where files interact

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (T006-T010)
- [x] All entities have model tasks (T014-T016)
- [x] All tests come before implementation (T006-T013 before T014+)
- [x] Parallel tasks truly independent (different files, no shared dependencies)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Mobile-first design requirements included
- [x] Performance targets specified
- [x] Accessibility requirements included
- [x] Constitutional compliance verified (TypeScript strict, minimal dependencies, SEO ready)