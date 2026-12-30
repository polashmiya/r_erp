const CELL = /("(?:[^"]|"")*"|[^,;\t]*)(?:[,;\t]|$)/g;
const CSV_FILE = /\.csv$/i;

const cellsOf = (row: string) =>
  [...row.matchAll(CELL)].map(([, cell = '']) =>
    cell
      .replace(/^"([\s\S]*)"$/, '$1')
      .replaceAll('""', '"')
      .trim(),
  );

export const parseCsv = (text: string): string[][] =>
  text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(cellsOf);

export async function readSheetRows(file: File): Promise<string[][]> {
  if (CSV_FILE.test(file.name)) return parseCsv(await file.text());
  const { readSheet } = await import('read-excel-file/browser');
  const rows = await readSheet(file);
  return rows.map((row) => row.map((cell) => String(cell ?? '').trim()));
}
