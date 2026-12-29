# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Tablab is a tablature editor on Next.js 16 (App Router), Material UI 9 and next-intl. `README.md` has the commands, the folder structure and the end-to-end test guide.

**Before writing Next.js code**, read the guide for that feature in `node_modules/next/dist/docs/` (index in `index.md`). It matches the installed version, which differs from what you may remember.

## Commands

- `pnpm exec <tool>` runs an installed tool. `npm` and `npx` refuse to run here, because `package.json` requires pnpm.
- `pnpm test <path>` runs one unit test file. Go through `pnpm test`, because it sets a Node flag that plain `jest` lacks.
- `pnpm typecheck` generates the route types that `tsc` needs.
- `E2E_FEATURES=editor pnpm test:e2e` runs one end-to-end feature. It builds the app first; read "End-to-end tests" in `README.md` before adding tests or avoiding the rebuild.

## Architecture

Plain functions in a single `src/` tree, imported through `@/*` (`docs/adr/0001*`).

- **Compilation** always runs on the server: in the API for the editor, and at build time for the Home riffs and About examples, where an invalid About example fails the build.
- **Pages** are Server Components, prerendered for each language. Put `'use client'` on the interactive parts only.
- **Server Components can't pass functions to MUI components**, which rules out `sx={(theme) => ...}` and `component={Link}` there. Use `LocalizedLinkButton` for links.
- **Internal links** use `Link` from `@/i18n/navigation`, which keeps the language in the URL.
- **Switching language replaces the whole page**, so `useState` is lost. Use `useStateAcrossLanguages` for what the user would miss.
- **Server-only modules** in `src/lib/`, such as the compiler, the PDF and the request schemas, start with `import 'server-only'`. Browser code takes only types from them, with `import type`; anything else fails the build.

## Conventions

- **Names** follow `GLOSSARY.md`: "tablature" and "compile", for example.
- **Texts** go in both files of `src/i18n/translations/`, in ICU syntax: `{name}` for values, `'{'` for a literal brace.
- **Tests**: observable behaviour goes in `e2e/`, finding elements by role, label or text. Jest covers the exported functions of `src/lib/` and API failures that no request can cause.
- **Comments** only give a reason that the code can't show: a decision, an external constraint or a non-obvious consequence. This includes doc comments, tests, scripts and config files.
  - Never describe what the code does. Use a better name, a type or a test name instead.
  - Never mention future work or known defects, or link to this repository's issues and pull requests. Tell the user what you found, and create an issue only after they agree.
  - Directives that tools read are exempt, but one that turns a check off must say why.
- **Commits** follow Conventional Commits, in English: `feat(editor): download the tablature as a PDF`.

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues (`raphaaj/tablab-website`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
