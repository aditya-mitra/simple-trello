<!--
Sync Impact Report:
Version change: 1.0.0 → 1.1.0
Modified principles:
- IV. Simple Technology Stack → Frontend-Only Stack
- New VI. Browser-First Architecture
Added sections: Frontend-Only Stack, Browser-First Architecture
Removed sections: None
Templates requiring updates: ⚠ plan-template.md, tasks-template.md need frontend focus
Follow-up TODOs: None
-->

# Simple Trello Constitution

## Core Principles

### I. TypeScript First
All application code MUST be written in TypeScript. JavaScript files are prohibited except for configuration files where TypeScript is not feasible. Type definitions MUST be explicit for all public interfaces, function parameters, and return values.

### II. Request Logging
All incoming requests MUST be logged with sufficient detail for debugging. Each log entry MUST include: timestamp, HTTP method, URL path, response status, and response time. Request/response bodies MAY be logged for non-sensitive data during development.

### III. No Testing or Linting (Proof-of-Concept)
This project explicitly excludes automated testing and linting to maintain simplicity for proof-of-concept development. Code quality relies on manual review and simplicity of implementation rather than tooling enforcement.

### IV. Frontend-Only Stack
This is a browser-based application with NO custom backend components. All data persistence MUST use browser-native storage (localStorage, sessionStorage, or IndexedDB). External APIs may be used if needed, but no custom server-side code is allowed.

### V. Proof-of-Concept Focus
All development decisions MUST prioritize rapid prototyping and core functionality demonstration over production readiness. Features should be implemented in the most direct way possible, with minimal abstraction layers or future-proofing.

### VI. Browser-First Architecture
The application MUST run entirely in the browser without requiring any server setup. All functionality MUST be achievable through client-side JavaScript/TypeScript. The application should work when opened directly from the filesystem (file:// protocol).

## Technology Requirements

Technology stack MUST remain minimal and browser-focused:
- Runtime: Browser-native JavaScript/TypeScript (no Node.js server)
- Frontend: Vanilla JavaScript/TypeScript or minimal framework (React/Vue only if justified)
- Storage: Browser-native storage APIs (localStorage, sessionStorage, IndexedDB)
- Build tooling: TypeScript compiler only, no complex bundlers or build processes
- Deployment: Static files that can be served from any web server or file system

## Development Workflow

Development follows a streamlined approach:
- Direct implementation without test-driven development
- Manual testing through browser interaction and console debugging
- Code review focuses on simplicity and adherence to core principles
- Deployment is static file copying to any web server or opening files directly

## Governance

This constitution governs all development decisions for the Simple Trello proof-of-concept project. Any changes to core principles require explicit justification and documentation of the reasoning.

All development work MUST verify compliance with these principles before implementation. Complexity MUST be justified against the proof-of-concept goals.

**Version**: 1.1.0 | **Ratified**: 2025-09-23 | **Last Amended**: 2025-09-23