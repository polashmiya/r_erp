import { describe, expect, it } from 'vitest';
import { exactFirst, parseCells, parseEntry, parsePaste } from './entry-text';

describe('parseEntry', () => {
  it('reads a qty before a star', () => {
    expect(parseEntry('12*soap')).toEqual({ term: 'soap', qty: 12 });
    expect(parseEntry(' 1.5 * rice ')).toEqual({ term: 'rice', qty: 1.5 });
    expect(parseEntry('3*')).toEqual({ term: '', qty: 3 });
  });

  it('keeps every other text as the search', () => {
    expect(parseEntry(' 8901001 ')).toEqual({ term: '8901001' });
    expect(parseEntry('250*')).toEqual({ term: '', qty: 250 });
    expect(parseEntry('0*soap')).toEqual({ term: '0*soap' });
    expect(parseEntry('soap*12')).toEqual({ term: 'soap*12' });
  });
});

describe('exactFirst', () => {
  const rows = [{ code: 'A12' }, { code: 'a1' }, { code: null }];
  const codesOf = (row: { code: string | null }) => [row.code];

  it('puts the row with the exact code first', () => {
    expect(exactFirst(rows, 'A1', codesOf).map((row) => row.code)).toEqual(['a1', 'A12', null]);
  });

  it('leaves the order alone without an exact code', () => {
    expect(exactFirst(rows, 'A', codesOf)).toBe(rows);
    expect(exactFirst(rows, '', codesOf)).toBe(rows);
  });
});

describe('pasted rows', () => {
  it('reads a code and its numbers from every row', () => {
    expect(parsePaste('G22\t1,042.5\t1.5\r\n\r\nZ-2\t12\t\r\n')).toEqual([
      { term: 'G22', numbers: [1042.5, 1.5] },
      { term: 'Z-2', numbers: [12, null] },
    ]);
  });

  it('keeps the place of empty and wrong cells', () => {
    expect(parseCells('1\tx\n\t2\n')).toEqual([
      [1, null],
      [null, 2],
    ]);
  });
});
