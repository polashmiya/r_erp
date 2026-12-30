import { describe, expect, it } from 'vitest';
import { toCsv, toSheetRows } from './download';

describe('toCsv', () => {
  it('writes a header row and escapes commas, quotes and new lines', () => {
    const csv = toCsv(
      [
        { name: 'Paracetamol, 500mg', note: 'say "hi"' },
        { name: 'ORS', note: null },
      ],
      [
        { header: 'Name', value: (r) => r.name },
        { header: 'Note', value: (r) => r.note },
      ],
    );

    expect(csv).toBe('\uFEFFName,Note\r\n"Paracetamol, 500mg","say ""hi"""\r\nORS,');
  });
});

describe('toSheetRows', () => {
  it('puts a bold header row first and keeps empty values empty', () => {
    const rows = toSheetRows(
      [{ code: 'KG', count: 3, note: null }],
      [
        { header: 'Code', value: (r) => r.code },
        { header: 'Count', value: (r) => r.count },
        { header: 'Note', value: (r) => r.note },
      ],
    );

    expect(rows).toEqual([
      [
        { value: 'Code', fontWeight: 'bold' },
        { value: 'Count', fontWeight: 'bold' },
        { value: 'Note', fontWeight: 'bold' },
      ],
      ['KG', 3, null],
    ]);
  });

  it('puts heading lines above the table and makes chosen rows bold', () => {
    const rows = toSheetRows(
      [
        { name: 'Cash', amount: 3 },
        { name: 'Total', amount: 3 },
      ],
      [
        { header: 'Name', value: (r) => r.name },
        { header: 'Amount', value: (r) => r.amount },
      ],
      { heading: ['Balance sheet'], isBold: (r) => r.name === 'Total' },
    );

    expect(rows[0]).toEqual([{ value: 'Balance sheet', fontWeight: 'bold' }]);
    expect(rows[1]).toEqual([]);
    expect(rows[3]).toEqual(['Cash', 3]);
    expect(rows[4]).toEqual([
      { value: 'Total', fontWeight: 'bold' },
      { value: 3, fontWeight: 'bold' },
    ]);
  });
});
