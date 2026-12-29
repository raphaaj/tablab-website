import { Locator, Page, expect } from '@playwright/test';
import { Locale } from '@e2e/support/pages';
import { ExamplesTable } from './examples';
import { SECTIONS, Section } from './sections';

export function sectionHeading(page: Page, section: Section): Locator {
  return page.getByRole('main').getByRole('heading', { name: section.name, exact: true });
}

// The headings are links too, but they aren't in a list.
export function tableOfContents(page: Page, locale: Locale): Locator {
  const [first] = SECTIONS[locale];

  return page
    .getByRole('main')
    .getByRole('list')
    .filter({ has: page.getByRole('link', { name: first.name, exact: true }) });
}

// A section near the end of the page is too close to it to reach the top.
export async function expectScrolledTo(page: Page, section: Section) {
  const heading = sectionHeading(page, section);

  await expect(heading).toBeInViewport();
  await expect(async () => {
    const isAtEnd = await page.evaluate(
      () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1
    );
    const box = await heading.boundingBox();
    expect(isAtEnd || Math.abs(box?.y ?? Infinity) < 60, `"${section.name}" is at the top`).toBe(
      true
    );
  }).toPass({ timeout: 5000 });
}

export async function expectHighlighted(contents: Locator, section: Section) {
  await expect
    .poll(async () => {
      const entries = await contents.getByRole('link').evaluateAll((links) =>
        links.map((link) => ({
          name: link.textContent,
          weight: Number(getComputedStyle(link).fontWeight),
        }))
      );
      const regular = Math.min(...entries.map((entry) => entry.weight));
      return entries.filter((entry) => entry.weight > regular).map((entry) => entry.name);
    })
    .toEqual([section.name]);
}

// Blocks are tables too, but without column headers.
export async function readExamplesTables(page: Page): Promise<ExamplesTable[]> {
  const tables = page
    .getByRole('main')
    .getByRole('table')
    .filter({ has: page.getByRole('columnheader') });

  const result: ExamplesTable[] = [];
  for (const table of await tables.all()) {
    await expect(table).toBeVisible();

    const headers = await table.getByRole('columnheader').allInnerTexts();
    // Only the examples have a button, which copies the instruction; the rows of a block don't.
    const rows = await table
      .getByRole('row')
      .filter({ has: page.getByRole('button') })
      .evaluateAll((elements) =>
        (elements as HTMLTableRowElement[]).map((row) =>
          Array.from(row.cells).map((cell) => cell.innerText)
        )
      );

    result.push({
      headers,
      rows: rows.map((cells) => cells.map(withoutBlankLinesOrTrailingSpaces)),
    });
  }
  return result;
}

// The leading spaces stay, because they align the header and footer rows.
function withoutBlankLinesOrTrailingSpaces(text: string): string {
  return text
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .join('\n');
}
