export function getTablatureRowLabelLength(numberOfStrings: number): number {
  return Math.trunc(1 + numberOfStrings / 10) + 2;
}

export function addLabelToTablatureBlockRows(tablatureBlock: string[]): string[] {
  const tablatureBlockRowLabelLength = getTablatureRowLabelLength(tablatureBlock.length - 2);

  return tablatureBlock.map((tablatureBlockRow, tablatureBlockRowIndex) => {
    const isHeaderRow = tablatureBlockRowIndex === 0;
    const isFooterRow = tablatureBlockRowIndex === tablatureBlock.length - 1;

    const label =
      isHeaderRow || isFooterRow
        ? ''.padStart(tablatureBlockRowLabelLength, ' ')
        : `${tablatureBlockRowIndex}) `.padStart(tablatureBlockRowLabelLength, ' ');

    return `${label}${tablatureBlockRow}`;
  });
}
