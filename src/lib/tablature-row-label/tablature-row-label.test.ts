import {
  addLabelToTablatureBlockRows,
  getTablatureRowLabelLength,
} from '@/lib/tablature-row-label/tablature-row-label';

describe(getTablatureRowLabelLength.name, () => {
  it.each([
    [1, 3],
    [6, 3],
    [9, 3],
    [10, 4],
    [12, 4],
    [100, 13],
  ])(
    'returns the label length for a tablature with %i strings',
    (numberOfStrings, expectedLength) => {
      expect(getTablatureRowLabelLength(numberOfStrings)).toBe(expectedLength);
    }
  );
});

describe(addLabelToTablatureBlockRows.name, () => {
  it('labels the string rows and blanks the header and footer rows', () => {
    const tablatureBlock = [
      '                   ',
      '---0---------------',
      '-------------------',
      '-------5-----------',
      '-----------7-------',
      '-------------------',
      '---0---------------',
      '                   ',
    ];

    expect(addLabelToTablatureBlockRows(tablatureBlock)).toEqual([
      '                      ',
      '1) ---0---------------',
      '2) -------------------',
      '3) -------5-----------',
      '4) -----------7-------',
      '5) -------------------',
      '6) ---0---------------',
      '                      ',
    ]);
  });

  it('widens the label for tablatures with ten or more strings', () => {
    const tablatureBlock = ['   ', ...Array.from({ length: 10 }, () => '---'), '   '];

    const labeledRows = addLabelToTablatureBlockRows(tablatureBlock);

    expect(labeledRows[0]).toBe('       ');
    expect(labeledRows[1]).toBe(' 1) ---');
    expect(labeledRows[10]).toBe('10) ---');
    expect(labeledRows[11]).toBe('       ');
  });

  it('does not mutate the received tablature block', () => {
    const tablatureBlock = ['   ', '---', '   '];

    addLabelToTablatureBlockRows(tablatureBlock);

    expect(tablatureBlock).toEqual(['   ', '---', '   ']);
  });
});
