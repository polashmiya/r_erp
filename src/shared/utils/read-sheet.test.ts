import { describe, expect, it } from 'vitest';
import { parseCsv, readSheetRows } from './read-sheet';

describe('parseCsv', () => {
  it('reads quotes, semicolons, tabs and the byte order mark', () => {
    expect(parseCsv('\uFEFF"A ""1"", x",2\r\nB;3\nC\t4').map((row) => row.slice(0, 2))).toEqual([
      ['A "1", x', '2'],
      ['B', '3'],
      ['C', '4'],
    ]);
  });
});

describe('readSheetRows', () => {
  it('reads a CSV file by its name', async () => {
    const file = new File(['Name,Metals\nZZT ring,"Gold, Ruby"'], 'designs.CSV');
    expect((await readSheetRows(file)).map((row) => row.slice(0, 2))).toEqual([
      ['Name', 'Metals'],
      ['ZZT ring', 'Gold, Ruby'],
    ]);
  });

  it('refuses a file that is not a workbook', async () => {
    await expect(readSheetRows(new File(['no'], 'designs.xlsx'))).rejects.toThrow();
  });
});
