# Tablab Website

[![Commitizen friendly](https://img.shields.io/badge/commitizen-friendly-brightgreen.svg)](http://commitizen.github.io/cz-cli/)


This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

## End-to-end tests

```bash
npx playwright install chromium   # once
npm run test:e2e                  # builds the app, serves it and tests it
npx playwright show-report        # results with screenshots and videos
```

The suite in `e2e/` runs in desktop and mobile Chromium, against a production build. It has to run unchanged on the old app (Next.js 14, Pages Router) and on the new one (Next.js 16, App Router), so it must not import anything from `src/`, and it finds elements by role, label or visible text.

| Variable | Purpose |
| --- | --- |
| `E2E_FEATURES` | Comma-separated features to run, such as `navigation,home`. Default: all. |
| `E2E_BASE_URL` | Tests an app that is already running, such as a deployed preview, instead of building this one. |
| `E2E_APP_VERSION` | `old` or `new`. Required with `E2E_BASE_URL`; otherwise taken from the installed Next.js version. |
| `E2E_PORT` | Port for the local server. Default: 3100. |

```bash
E2E_FEATURES=navigation npm run test:e2e
E2E_BASE_URL=https://preview.example.com E2E_APP_VERSION=new npm run test:e2e
```

Select features with `E2E_FEATURES`, not with a path argument: Playwright matches those against the full path, so `home` would match everything under `/home`. To avoid rebuilding while writing tests, keep `npm run start -- -p 3200` running and point `E2E_BASE_URL` at it.

### Adding tests

- **Features** are the folders in `e2e/features/`. Creating `e2e/features/<feature>/<name>.spec.ts` is enough to add one; there is no list to update. Helpers and expected wording used by one feature stay in its folder. Features named `api-*` run once instead of on both screen sizes.
- **Shared helpers** are in `e2e/support/`. Import `test` and `expect` from `e2e/support/test`, not from `@playwright/test`. `e2e/support/pages` has the languages, `pagePath` to open a page by its prefixed URL, and `expectPageUrl` to check where a link led. `e2e/support/api` has the error tests that both API endpoints share.
- **Tests apply to both versions** unless marked with `NEW_ONLY`, on a test or a `describe`. Those are skipped on the old app:

  ```ts
  test('redirects /about', { tag: NEW_ONLY }, async ({ page }) => { ... });
  ```

- Every test saves a screenshot and a video for visual review. They are never compared, so they can't fail a run.

CI runs lint, type checking, unit tests and this suite on every pull request, and uploads the results as the `e2e-results` artifact. The features it runs are set by `E2E_FEATURES` in `.github/workflows/ci.yml`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
