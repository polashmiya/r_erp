const QTY_AND_TERM = /^\s*(\d+(?:\.\d+)?)\s*\*\s*(.*)$/;

export function parseEntry(text: string): { term: string; qty?: number } {
  const [, qty, term = ''] = QTY_AND_TERM.exec(text) ?? [];
  return qty && Number(qty) > 0 ? { term: term.trim(), qty: Number(qty) } : { term: text.trim() };
}

const toNumber = (text = '') => {
  const value = text.replace(/,/g, '').trim();
  return value && Number.isFinite(Number(value)) ? Number(value) : null;
};

const rowsOf = (text: string) => text.replace(/\r/g, '').replace(/\n+$/, '').split('\n');

export const isPastedTable = (text: string) => /[\t\n]/.test(text.trim());

export const parseCells = (text: string) =>
  rowsOf(text).map((row) => row.split('\t').map((cell) => toNumber(cell)));

export const parsePaste = (text: string) =>
  rowsOf(text)
    .map((row) => row.split(/\t| {2,}/))
    .map(([term = '', ...cells]) => ({ term: term.trim(), numbers: cells.map(toNumber) }))
    .filter((row) => row.term);

const same = (code: string | null | undefined, term: string) =>
  code?.trim().toLowerCase() === term.toLowerCase();

export function exactFirst<Row>(
  rows: Row[],
  term: string,
  codesOf: (row: Row) => (string | null | undefined)[] = () => [],
): Row[] {
  const exact = term
    ? rows.find((row) => codesOf(row).some((code) => same(code, term)))
    : undefined;
  return exact ? [exact, ...rows.filter((row) => row !== exact)] : rows;
}
