import { getTablatureRowLabelLength } from '@/lib/tablature-row-label/tablature-row-label';

const MIN_ROWS_LENGTH = 20;

export const MAX_ROWS_LENGTH = 500;

const NUMBER_OF_STRINGS_WITH_SHORTEST_LABEL = 1;

export function getRowsLengthToFit(widthInPixels: number, numberOfStrings: number): number {
  // This relation was determined empirically, with the shortest row labels.
  const rowsLength = Math.trunc(0.103 * widthInPixels - 6.58);
  const extraLabelLength =
    getTablatureRowLabelLength(numberOfStrings) -
    getTablatureRowLabelLength(NUMBER_OF_STRINGS_WITH_SHORTEST_LABEL);

  return Math.min(Math.max(rowsLength - extraLabelLength, MIN_ROWS_LENGTH), MAX_ROWS_LENGTH);
}
