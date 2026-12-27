# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
pnpm install              # Install dependencies (pnpm's version is pinned in package.json)
pnpm dev                  # Start Next.js dev server
pnpm build                # Production build
pnpm start                # Start production server

# Testing
pnpm test                 # Run all Jest tests
pnpm test path/to/test.test.ts  # Run a single test file
pnpm test --watch         # Watch mode
pnpm test:coverage        # Run tests with coverage report
pnpm test:e2e             # Playwright suite, see "End-to-end tests" in README.md

# Linting & Formatting
pnpm lint                 # ESLint check
pnpm lint:fix             # ESLint auto-fix
pnpm typecheck            # Generate route types and run tsc
pnpm prettier:check       # Prettier check
pnpm prettier:write       # Prettier auto-format
```

## Architecture

This is a **Next.js 16 (App Router)** tablature editor — a web-based guitar tab editor with PDF export. The stack uses **Material-UI** and **next-intl** for i18n (Portuguese-BR, the default, and English).

It is being migrated from the Pages Router: pages not ported yet are placeholders, and endpoints not ported yet are missing. The old code is on the `e2e-baseline` branch (`git show e2e-baseline:src/pages/index.tsx`).

### Source Layout

There is a single `src/` tree of plain modules, without dependency injection (`docs/adr/0001*`):

- **`src/app/[locale]/`** — Pages and the root layout, prerendered for each language
- **`src/components/`** — React components: `layout/`, `common/` and `tablature/` are shared, the others belong to one page
- **`src/lib/`** — Logic as exported functions, with their unit tests alongside
- **`src/i18n/`** — Supported languages, routing, and the texts in `translations/`
- **`src/contexts/`**, **`src/hooks/`**, **`src/theme/`**, **`src/fonts/`** — Snackbar, hooks, MUI theme and local fonts
- **`src/proxy.ts`** — Redirects URLs without a language prefix

`@/*` is the only path alias, for `src/*`.

### Key Conventions

- **Server Components** by default; `'use client'` only on interactive parts. Server Components can't pass functions to MUI components, including `sx={(theme) => ...}` callbacks.
- **Internal links** use `Link` from `@/i18n/navigation`, which keeps the language prefix. From a Server Component, use `LocalizedLinkButton`.
- **Texts** use ICU message syntax: `{name}` for values, `'{'` for a literal brace.
- **ESLint rule**: MUI imports must not be more than 2 levels deep (e.g., `@mui/material/Button` is fine, `@mui/material/Button/something` is not).
- **Class members** must have explicit accessibility modifiers (`public`/`private`/`protected`).

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues (`raphaaj/tablab-website`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
