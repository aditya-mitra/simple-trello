<!--
Sync Impact Report:
Version change: 1.0.0 → 1.1.0
Modified principles: IV. Performance-First Architecture (expanded mobile-first requirements)
Added sections: VI. Mobile-First Design (NON-NEGOTIABLE) - new principle
Removed sections: N/A
Templates requiring updates: ✅ Updated .specify/templates/plan-template.md
Follow-up TODOs: None
-->

# Simple Trello Constitution

## Core Principles

### I. TypeScript-First
All code MUST be written in TypeScript with strict type checking enabled. No `any` types permitted except for third-party library integration where types are unavailable. Type definitions MUST be comprehensive and all functions MUST have explicit return types.

### II. SEO Optimization (NON-NEGOTIABLE)
Every page MUST implement proper SEO fundamentals: semantic HTML structure, meta tags, Open Graph tags, structured data (JSON-LD), and accessibility standards (WCAG 2.1 AA). Core Web Vitals MUST meet Google's thresholds: LCP <2.5s, FID <100ms, CLS <0.1.

### III. Next.js App Router
Application MUST use Next.js 14+ App Router with server components as the default. Client components MUST be explicitly marked with 'use client' and used only when necessary for interactivity. File-system routing MUST follow Next.js conventions.

### IV. Performance-First Architecture
Code MUST prioritize performance: automatic code splitting, image optimization via next/image, lazy loading for non-critical components, and bundle size monitoring. JavaScript bundles MUST remain under 250KB initial load.

### V. Minimal Dependencies
Dependencies MUST be justified and minimal. Each new dependency MUST solve a specific problem that cannot be reasonably implemented in-house. Prefer Next.js built-in solutions over third-party libraries where possible.

### VI. Mobile-First Design (NON-NEGOTIABLE)
Application MUST be designed mobile-first and ALWAYS responsive across all devices. All layouts, components, and interactions MUST work seamlessly on mobile devices before desktop considerations. CSS breakpoints MUST follow mobile-first methodology (min-width, not max-width). Touch targets MUST be minimum 44px. Mobile usability testing is mandatory for every feature.

## Development Standards

Application MUST implement responsive design with mobile-first approach using CSS modules or Tailwind CSS. Dark mode support is required. All interactive elements MUST have proper focus states and keyboard navigation.

Error boundaries MUST be implemented for component isolation. Loading states MUST be implemented for all async operations. Environment variables MUST be properly typed and validated.

## Quality Gates

Every feature MUST include:
- TypeScript compilation without errors
- ESLint and Prettier formatting
- Lighthouse score >90 for Performance, Accessibility, Best Practices, and SEO
- Mobile-first responsive design verification across all breakpoints (320px to 1920px+)
- Touch interaction testing on mobile devices
- Meta tag validation for social sharing

## Governance

This constitution supersedes all other development practices. Code reviews MUST verify compliance with all principles. Performance regressions MUST be justified or rejected. Dependencies MUST be approved based on minimal dependency principle. Mobile-first design violations are grounds for immediate feature rejection.

Use CLAUDE.md for development guidance and context-specific implementation details.

**Version**: 1.1.0 | **Ratified**: 2025-09-22 | **Last Amended**: 2025-09-22