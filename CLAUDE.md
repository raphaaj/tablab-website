# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev               # Start Next.js dev server
npm run build             # Production build (auto-cleans .next cache first)
npm run start             # Start production server

# Testing
npm test                  # Run all Jest tests
npm test -- path/to/test.test.ts  # Run a single test file
npm test -- --watch       # Watch mode
npm run test:coverage     # Run tests with coverage report
npm run test:e2e          # Build the app and run the Playwright suite (see README.md)
npm run typecheck         # TypeScript check

# Linting & Formatting
npm run lint              # ESLint check
npm run lint:fix          # ESLint auto-fix
npm run prettier:check    # Prettier check
npm run prettier:write    # Prettier auto-format
```

## Architecture

This is a **Next.js 14 (Pages Router)** tablature editor — a web-based guitar tab editor with PDF export. The stack uses **Material-UI**, **TSyringe** for dependency injection, and **next-i18next** for i18n (English + Portuguese-BR).

### Source Layout

Code is split into three layers under `src/`:

- **`src/client/`** — React components, hooks, contexts, client-side services, DI container
- **`src/server/`** — API business logic, compilation services, error providers, DI container
- **`src/common/`** — Shared models, enums, helpers, view models (DTOs) used by both layers
- **`src/pages/`** — Next.js pages and API routes (`pages/api/tablature/index.ts` and `pages/api/tablature/download.ts`)

Unit tests mirror this structure under `tests/`. End-to-end tests are in `e2e/`; read the "End-to-end tests" section of `README.md` before changing them.

### Dependency Injection

TSyringe is used for IoC. Each layer has its own container (`src/client/container.ts`, `src/server/container.ts`). Services are registered against interfaces/injection tokens. `reflect-metadata` must be imported before container usage — this is handled in `src/pages/_app.tsx` (client) and in the API route files (server), and in `jest.setup.ts` for tests.

### Path Aliases

TypeScript path aliases are configured (matching `tsconfig.json`):
- `@client/*` → `src/client/*`
- `@server/*` → `src/server/*`
- `@common/*` → `src/common/*`
- `@pages/*` → `src/pages/*`
- `@tests/*` → `tests/*`

### API Routes

- `POST /api/tablature` — Compile tablature instructions into a structured response
- `POST /api/tablature/download` — Compile and return a PDF (via PDFKit)

Both routes validate requests with AJV JSON schema validators (defined in view model files), resolve services from the TSyringe server container, and return i18n-aware error responses.

### Key Conventions

- **ESLint rule**: MUI imports must not be more than 2 levels deep (e.g., `@mui/material/Button` is fine, `@mui/material/Button/something` is not).
- **Class members** must have explicit accessibility modifiers (`public`/`private`/`protected`).
- **Emotion** imports use the `/** @jsxImportSource @emotion/react */` pragma where needed.
- **i18n error messages** flow through `TranslationService` on the server; client error display uses snackbar context.
- **Test mocks** live in `tests/.mocks/` as factory functions; test utilities in `tests/.utils/`.

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues (`raphaaj/tablab-website`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
