import { getTablatureRowLabelLength } from '@/lib/tablature-row-label/tablature-row-label';

const MIN_ROWS_LENGTH = 20;

/** The longest rows that the API accepts. */
export const MAX_ROWS_LENGTH = 500;

const NUMBER_OF_STRINGS_WITH_SHORTEST_LABEL = 1;

/** The length of the rows, without their labels, that makes a block fit in a width in pixels. */
export function getRowsLengthToFit(availableWidth: number, numberOfStrings: number): number {
  // This relation was determined empirically, with the shortest row labels.
  const rowsLength = Math.trunc(0.103 * availableWidth - 6.58);
  const extraLabelLength =
    getTablatureRowLabelLength(numberOfStrings) -
    getTablatureRowLabelLength(NUMBER_OF_STRINGS_WITH_SHORTEST_LABEL);

  return Math.min(Math.max(rowsLength - extraLabelLength, MIN_ROWS_LENGTH), MAX_ROWS_LENGTH);
}
