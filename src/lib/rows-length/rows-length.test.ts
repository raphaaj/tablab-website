import { getRowsLengthToFit } from '@/lib/rows-length/rows-length';

describe(getRowsLengthToFit.name, () => {
  it.each([
    // That the blocks really fit is checked in a browser, by the end-to-end tests.
    [600, 6, 55],
    [1000, 6, 96],
    [1000, 9, 96],
  ])('fills %d pixels with %d strings', (availableWidth, numberOfStrings, rowsLength) => {
    expect(getRowsLengthToFit(availableWidth, numberOfStrings)).toBe(rowsLength);
  });

  it('leaves room for the longer labels of 10 strings or more', () => {
    expect(getRowsLengthToFit(1000, 10)).toBe(95);
    expect(getRowsLengthToFit(1000, 12)).toBe(95);
  });

  it.each([0, 100, 250])('never goes below 20, even in %d pixels', (availableWidth) => {
    expect(getRowsLengthToFit(availableWidth, 6)).toBe(20);
  });

  it.each([5000, 7680, 100000])('never goes above the 500 of the API, in %d pixels', (width) => {
    expect(getRowsLengthToFit(width, 6)).toBe(500);
    expect(getRowsLengthToFit(width, 12)).toBeLessThanOrEqual(500);
  });
});
