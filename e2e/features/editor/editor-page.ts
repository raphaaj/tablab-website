import { Locator, Page } from '@playwright/test';
import { Locale, pagePath } from '../../support/pages';
import { expect } from '../../support/test';

interface EditorLabels {
  instructions: string;
  title: string;
  observations: string;
  numberOfStrings: string;
  initialSpacing: string;
  showOptions: string;
  hideOptions: string;
  compile: string;
  block: string;
}

const LABELS: Record<Locale, EditorLabels> = {
  'pt-BR': {
    instructions: 'Instruções',
    title: 'Título',
    observations: 'Observações',
    numberOfStrings: 'Número de cordas',
    initialSpacing: 'Espaçamento inicial',
    showOptions: 'Exibir opções avançadas',
    hideOptions: 'Ocultar opções avançadas',
    compile: 'Escrever tablatura',
    block: 'bloco de tablatura',
  },
  'en-US': {
    instructions: 'Instructions',
    title: 'Title',
    observations: 'Observations',
    numberOfStrings: 'Number of strings',
    initialSpacing: 'Initial spacing',
    showOptions: 'Show advanced options',
    hideOptions: 'Hide advanced options',
    compile: 'Write tablature',
    block: 'tablature block',
  },
};

/** The editor page, described by what a user sees in it. */
export class EditorPage {
  public readonly main: Locator;
  public readonly instructions: Locator;
  public readonly title: Locator;
  public readonly observations: Locator;
  public readonly numberOfStrings: Locator;
  public readonly initialSpacing: Locator;
  public readonly showOptionsButton: Locator;
  public readonly hideOptionsButton: Locator;
  public readonly compileButton: Locator;
  /** The blocks of the tablature, or their placeholders while it compiles. */
  public readonly blocks: Locator;

  public constructor(
    public readonly page: Page,
    private readonly locale: Locale
  ) {
    const labels = LABELS[locale];

    this.main = page.getByRole('main');
    this.instructions = this.main.getByRole('textbox', { name: labels.instructions });
    this.title = this.main.getByRole('textbox', { name: labels.title });
    this.observations = this.main.getByRole('textbox', { name: labels.observations });
    this.numberOfStrings = this.main.getByRole('combobox', { name: labels.numberOfStrings });
    this.initialSpacing = this.main.getByRole('combobox', { name: labels.initialSpacing });
    this.showOptionsButton = this.main.getByRole('button', { name: labels.showOptions });
    this.hideOptionsButton = this.main.getByRole('button', { name: labels.hideOptions });
    this.compileButton = this.main.getByRole('button', { name: labels.compile });
    this.blocks = this.main.getByRole('table', { name: labels.block });
  }

  public async open() {
    await this.page.goto(pagePath('editor', this.locale));

    // Until the page finishes loading its scripts, clicks have no effect and typed text is lost.
    // A button that responds is the only sign of it that doesn't depend on the framework.
    await expect(async () => {
      if (!(await this.hideOptionsButton.isVisible())) {
        await this.showOptionsButton.click({ timeout: 1000 });
      }
      await expect(this.hideOptionsButton).toBeVisible({ timeout: 1000 });
    }).toPass();
    await this.hideOptions();
  }

  public async showOptions() {
    await this.showOptionsButton.click();
    await expect(this.title).toBeVisible();
  }

  public async hideOptions() {
    await this.hideOptionsButton.click();
    await expect(this.title).toBeHidden();
  }

  public async select(field: Locator, option: number) {
    await field.click();
    await this.page.getByRole('option', { name: String(option), exact: true }).click();
    await expect(field).toHaveText(String(option));
  }

  public async compile(instructions: string) {
    await this.instructions.fill(instructions);
    await this.compileButton.click();
  }

  public block(number: number): Locator {
    const name = `${LABELS[this.locale].block} ${number}`;
    return this.main.getByRole('table', { name, exact: true });
  }

  /** The text of each row of a compiled block, from the header to the footer. */
  public async rowsOfBlock(number: number): Promise<string[]> {
    const rows = this.block(number).getByRole('row');
    // Placeholders have rows too, but without text.
    await expect(rows.nth(1)).toContainText('1)');
    return rows.allTextContents();
  }
}
