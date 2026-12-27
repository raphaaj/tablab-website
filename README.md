# Tablab

A web editor that turns short written instructions into guitar tablatures, which can be read on screen or downloaded as a PDF. It is available in Portuguese and English at [tablab-website.vercel.app](https://tablab-website.vercel.app).

Built with [Next.js](https://nextjs.org/) (App Router), [Material UI](https://mui.com/material-ui/), [next-intl](https://next-intl.dev/) and the [`tablab`](https://www.npmjs.com/package/tablab) library.

## Getting started

You need [Node.js](https://nodejs.org/) 26 and [pnpm](https://pnpm.io/installation), whose version is pinned in `package.json`.

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build`, then `pnpm start` | Production build and server |
| `pnpm test` | Unit tests. Accepts a file path or `--watch` |
| `pnpm test:coverage` | Unit tests with a coverage report |
| `pnpm test:e2e` | [End-to-end tests](#end-to-end-tests) |
| `pnpm typecheck` | Type checking |
| `pnpm lint`, `pnpm lint:fix` | ESLint |
| `pnpm prettier:check`, `pnpm prettier:write` | Formatting |

## Structure

| Folder | Contents |
| --- | --- |
| `src/app/[locale]/` | Pages, served under their language, such as `/pt-BR/about` |
| `src/app/api/` | `POST /api/tablature` compiles a tablature, `POST /api/tablature/download` returns it as a PDF |
| `src/components/` | React components: `common/`, `layout/` and `tablature/` are shared, the others belong to one page |
| `src/lib/` | Logic without React, in plain functions, with unit tests next to them |
| `src/i18n/` | Languages, and the texts in `translations/` |
| `src/proxy.ts` | Redirects URLs without a language |
| `e2e/` | End-to-end tests |
| `docs/adr/` | Architecture decisions |

[`GLOSSARY.md`](GLOSSARY.md) defines the terms used in the code, such as "block" and "instruction".

## Contributing

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), in English:

```
feat(editor): download the tablature as a PDF
```

Most behaviour is tested through the running app, by the end-to-end tests. Unit tests are for the logic in `src/lib/`, and for API failures that no request can cause.

## End-to-end tests

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e                           # builds the app, serves it and tests it
pnpm exec playwright show-report        # results with screenshots and videos
```

The suite in `e2e/` runs in desktop and mobile Chromium, against a production build. It can also run on the previous version of the app (Next.js 14, Pages Router), to compare the two (tests that check texts corrected since then fail there), so it must not import anything from `src/`, and it finds elements by role, label or visible text.

| Variable | Purpose |
| --- | --- |
| `E2E_FEATURES` | Comma-separated features to run, such as `navigation,home`. Default: all. |
| `E2E_BASE_URL` | Tests an app that is already running, such as a deployed preview, instead of building this one. |
| `E2E_APP_VERSION` | `old` or `new`. Required with `E2E_BASE_URL`; otherwise taken from the installed Next.js version. |
| `E2E_PORT` | Port for the local server. Default: 3100. |

```bash
E2E_FEATURES=navigation pnpm test:e2e
E2E_BASE_URL=https://preview.example.com E2E_APP_VERSION=new pnpm test:e2e
```

Select features with `E2E_FEATURES`, not with a path argument: Playwright matches those against the full path, so `home` would match everything under `/home`. To avoid rebuilding while writing tests, keep `pnpm start -p 3200` running and point `E2E_BASE_URL` at it.

### Adding tests

- **Features** are the folders in `e2e/features/`. Creating `e2e/features/<feature>/<name>.spec.ts` is enough to add one; there is no list to update. Helpers and expected wording used by one feature stay in its folder. Features named `api-*` run once instead of on both screen sizes.
- **Shared helpers** are in `e2e/support/`. Import `test` and `expect` from `e2e/support/test`, not from `@playwright/test`. `e2e/support/pages` has the languages, `pagePath` to open a page by its prefixed URL, and `expectPageUrl` to check where a link led. `e2e/support/api` has the error tests that both API endpoints share. `e2e/support/layout` drives the navigation bars and the language menu, and `e2e/support/editor-page` the editor.
- **Tests apply to both versions** unless marked with `NEW_ONLY`, on a test or a `describe`. Those are skipped on the old app:

  ```ts
  test('redirects /about', { tag: NEW_ONLY }, async ({ page }) => { ... });
  ```

- Every test saves a screenshot and a video for visual review. They are never compared, so they can't fail a run.

CI runs lint, type checking, unit tests and this suite on every pull request. The results, with the screenshots and videos, can be downloaded from the run's page on GitHub as the `e2e-results` artifact, for 14 days.

## Deployment

The app is deployed on [Vercel](https://vercel.com/), which also creates a preview for every pull request. `engines` in `package.json` chooses the Node.js version, for Vercel and for CI.
