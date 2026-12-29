import 'server-only';
import {
  addLabelToTablatureBlockRows,
  getTablatureRowLabelLength,
} from '@/lib/tablature-row-label/tablature-row-label';
import path from 'node:path';
import PDFDocument from 'pdfkit';

// Read at run time, so next.config.ts has to include them in the deployed function.
const FONTS = {
  normal: path.join(process.cwd(), 'src/fonts/Montserrat/static/Montserrat-Regular.ttf'),
  monospace: path.join(process.cwd(), 'src/fonts/Source_Code_Pro/static/SourceCodePro-Regular.ttf'),
  brand: path.join(process.cwd(), 'src/fonts/Gloria_Hallelujah/GloriaHallelujah-Regular.ttf'),
};

const BRAND_NAME = 'Tablab';

type Color = [number, number, number];
const TEXT_COLOR: Color = [33, 33, 33];
const BRAND_COLOR: Color = [183, 28, 28];

const MARGINS = { bottom: 71, left: 42, right: 42, top: 42 };

/** The number of monospace characters that fit in a line of the page. */
const CHARACTERS_PER_LINE = 84;
const MAX_NUMBER_OF_BLOCKS = 100;

export type TablaturePdfContent = {
  title?: string | null;
  observations?: string | null;
  /** The blocks of the tablature, with rows of the length given by `getPdfRowsLength`. */
  blocks: string[][];
};

/** The length that makes the rows, with their labels, take the full width of the page. */
export function getPdfRowsLength(numberOfStrings: number): number {
  return CHARACTERS_PER_LINE - getTablatureRowLabelLength(numberOfStrings);
}

/** Creates the whole PDF before returning it, so that a failure never leaves half a file. */
export async function createTablaturePdf(
  content: TablaturePdfContent
): Promise<Buffer<ArrayBuffer>> {
  const title = content.title?.trim() ?? '';
  const observations = content.observations?.trim() ?? '';

  const document = new PDFDocument({
    info: { Title: title, Author: BRAND_NAME, CreationDate: new Date() },
    size: 'A4',
    pdfVersion: '1.7ext3',
    // The footers can only be written once the number of pages is known.
    bufferPages: true,
    font: FONTS.normal,
    margins: MARGINS,
  });
  const file = readAll(document);

  if (title) {
    document.font(FONTS.normal, 16).fillColor(BRAND_COLOR).text(title, { lineGap: 4 });
    document.moveDown(0.5);
  }

  if (observations) {
    document.font(FONTS.normal, 10).fillColor(TEXT_COLOR).text(observations, { lineGap: 2 });
    document.moveDown(1);
  }

  writeBlocks(document, content.blocks.slice(0, MAX_NUMBER_OF_BLOCKS));
  writeFooters(document);
  document.end();

  return file;
}

function readAll(document: PDFKit.PDFDocument): Promise<Buffer<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    document.on('data', (chunk: Buffer) => chunks.push(chunk));
    document.on('end', () => resolve(Buffer.concat(chunks)));
    document.on('error', reject);
  });
}

function writeBlocks(document: PDFKit.PDFDocument, blocks: string[][]): void {
  document.font(FONTS.monospace, 10).fillColor(TEXT_COLOR);

  for (const block of blocks) {
    const text = addLabelToTablatureBlockRows(block).join('\n');
    const options: PDFKit.Mixins.TextOptions = { align: 'justify', lineGap: 3 };

    const { height, margins } = document.page;
    const fitsPage = document.y + document.heightOfString(text, options) < height - margins.bottom;
    if (!fitsPage) document.addPage();

    document.text(text, options).moveDown();
  }
}

function writeFooters(document: PDFKit.PDFDocument): void {
  const { start, count } = document.bufferedPageRange();

  for (let index = start; index < start + count; index++) {
    document.switchToPage(index);

    const { height, margins, width } = document.page;
    const top = height - margins.bottom;
    // Writing below the bottom margin would add a page.
    margins.bottom = 0;

    document
      .lineWidth(0.75)
      .strokeColor([0, 0, 0])
      .strokeOpacity(0.12)
      .moveTo(margins.left, top)
      .lineTo(width - margins.right, top)
      .stroke();

    document.font(FONTS.brand, 16).fillColor(BRAND_COLOR);
    const brandHeight = document.heightOfString(BRAND_NAME);
    document.text(BRAND_NAME, margins.left, top, { align: 'left' });

    const pageNumber = `${index + 1}/${count}`;
    document.font(FONTS.normal, 9).fillColor(TEXT_COLOR);
    const pageNumberTop = top + 0.5 * (brandHeight - document.heightOfString(pageNumber));
    document.text(pageNumber, margins.left, pageNumberTop, { align: 'right', characterSpacing: 1 });

    margins.bottom = MARGINS.bottom;
  }
}
