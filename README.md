# Tablab

A web editor that turns short written instructions into guitar tablatures, which can be read on screen or downloaded as a PDF. It is available in Portuguese and English at [tablab-website.vercel.app](https://tablab-website.vercel.app).

Built with [Next.js](https://nextjs.org/) (App Router), [Material UI](https://mui.com/material-ui/), [next-intl](https://next-intl.dev/) and the [`tablab`](https://www.npmjs.com/package/tablab) library.

## Getting started

You need [Node.js](https://nodejs.org/) 26 and [pnpm](https://pnpm.io/installation) 12.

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

Comments only give reasons that the code can't show. They never describe what the code does, nor mention future work or known defects. The full rule is under "Conventions" in [`CLAUDE.md`](CLAUDE.md).

Most behaviour is tested through the running app, by the end-to-end tests. Unit tests are for the logic in `src/lib/`, and for API failures that no request can cause.

## End-to-end tests

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e                           # builds the app, serves it and tests it
pnpm exec playwright show-report        # results with screenshots
```

The suite in `e2e/` runs in desktop and mobile Chromium, against a production build. It checks the app only from the outside: it must not import anything from `src/`, and it finds elements by role, label or visible text.

| Variable | Purpose |
| --- | --- |
| `E2E_FEATURES` | Comma-separated features to run, such as `navigation,home`. Default: all. |
| `E2E_BASE_URL` | Tests an app that is already running, such as a deployed preview, instead of building this one. |
| `E2E_PORT` | Port for the local server, or for the proxy to a protected preview. Default: 3100. |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Opens the preview in `E2E_BASE_URL`, when Vercel protects it with a sign-in. |

```bash
E2E_FEATURES=navigation pnpm test:e2e
E2E_BASE_URL=https://preview.example.com pnpm test:e2e
```

Select features with `E2E_FEATURES`, not with a path argument: Playwright matches those against the full path, so `home` would match everything under `/home`. To avoid rebuilding while writing tests, keep `pnpm start -p 3200` running and point `E2E_BASE_URL` at it.

Tests run in 4 parallel workers, or 2 in CI. Use `pnpm test:e2e --workers=2` on a computer that is short of memory or running several suites at once.

Read [`docs/testing.md`](docs/testing.md) before writing or debugging an end-to-end test. It has the lessons learned so far, and how to check which files get deployed.

### Testing a Vercel preview

Previews ask for a sign-in, which the tests skip with the secret from the Vercel project, in Settings > Deployment Protection > Protection Bypass for Automation. `read -s` keeps it out of the shell history:

```bash
read -rs VERCEL_AUTOMATION_BYPASS_SECRET && export VERCEL_AUTOMATION_BYPASS_SECRET
E2E_BASE_URL=https://<preview>.vercel.app pnpm test:e2e
```

Playwright writes the headers it sends to its reports, and those of CI are public, like the repository. So the secret is added by a local proxy, `e2e/support/preview-proxy.mts`, and must never be in `extraHTTPHeaders` or in a test.

### Adding tests

- **Features** are the folders in `e2e/features/`. Creating `e2e/features/<feature>/<name>.spec.ts` is enough to add one; there is no list to update. Helpers and expected wording used by one feature stay in its folder. Features named `api-*` run once instead of on both screen sizes.
- **Shared helpers** are in `e2e/support/`, imported through `@e2e/*`. `e2e/support/pages` has the languages, `pagePath` to open a page by its prefixed URL, and `expectPageUrl` to check where a link led. `e2e/support/api` has the error tests that both API endpoints share. `e2e/support/layout` drives the navigation bars and the language menu, and `e2e/support/editor-page` the editor.
- Every test saves a screenshot for visual review. Screenshots are never compared, so they can't fail a run.

CI runs lint, the formatting check, type checking, unit tests and this suite on every pull request. The results, with the screenshots, can be downloaded from the run's page on GitHub as the `e2e-results` artifact, for 14 days.

A separate job runs the suite against the Vercel preview of the pull request's latest commit. It uses the `VERCEL_AUTOMATION_BYPASS_SECRET` repository secret, so it's skipped for pull requests from forks. Its results are kept only when it fails, as the `e2e-preview-results` artifact.

## Deployment

The app is deployed on [Vercel](https://vercel.com/), which also creates a preview for every pull request. `engines` in `package.json` chooses the Node.js version, for Vercel and for CI.
