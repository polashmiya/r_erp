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
});
