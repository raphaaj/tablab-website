# Testing lessons

What the end-to-end tests taught us that the code doesn't show. When you learn something new, add it here in the pull request that found it, unless a comment beside the relevant line is enough.

## Finding elements

- **An open Material UI menu or drawer hides the rest of the page from role locators.** Even `getByRole('main')` finds nothing until it closes. `switchLanguage` in `e2e/support/layout.ts` waits for that.
- **Next.js adds a hidden `role="alert"` element to every page**, to announce navigation. Search for alerts within `main`, or filter them by text when they are outside it, like the notifications.
- **The placeholders shown while compiling are tables with the same label as real blocks.** Wait for the text of a row, not only for the table. `rowsOfBlock` in `e2e/support/editor-page.ts` does.
- **Links on Home can share their name with a navigation link**, such as "Go to editor". Search within `main`.

## Timing

- **Until the page loads its scripts, clicks have no effect and typed text is lost**, although the elements are already visible. `EditorPage.open` and `openLayoutMenu`, in `e2e/support/`, wait or retry. Elsewhere, retry the action until its effect shows, checking for the effect before each try: a second click on a toggle would undo the first.
- **`toBeHidden` also passes for an element that hasn't appeared yet.** To test that something disappears, first expect it to be visible.

## Compilation errors

- **The `tablab` library accepts an unclosed brace**, as in `m { 5-7 6-5`. For an instruction that fails, use a string that doesn't exist, such as `9-5` with 6 strings.

## Trusting a test

- **See every new test fail for the right reason.** If the behaviour already exists, break the app on purpose, then restore it.

## Checking which files get deployed

Files read at run time, such as the PDF fonts, can be missing from a deployment although they work locally. To check without deploying:

1. Set `output: 'standalone'` in `next.config.ts`, temporarily, and run `pnpm build`.
2. Copy `.next/standalone` out of the repository, so that it can't find the files there.
3. Run `node server.js` in the copy, and send a request that needs the files. A missing font makes `POST /api/tablature/download` return 500.
