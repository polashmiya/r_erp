export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | boolean | null | undefined;
}

const escape = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const lines = [
    columns.map((c) => escape(c.header)).join(','),
    ...rows.map((row) => columns.map((c) => escape(c.value(row))).join(',')),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

export function saveBlob(fileName: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv<T>(fileName: string, rows: T[], columns: CsvColumn<T>[]) {
  const blob = new Blob([toCsv(rows, columns)], { type: 'text/csv;charset=utf-8' });
  saveBlob(fileName.endsWith('.csv') ? fileName : `${fileName}.csv`, blob);
}

const XLSX_EXTENSION = '.xlsx';

export interface SheetOptions<T> {
  heading?: string[];
  isBold?: (row: T) => boolean;
}

const bold = (value: string | number | boolean) => ({ value, fontWeight: 'bold' as const });

export function toSheetRows<T>(
  rows: T[],
  columns: CsvColumn<T>[],
  { heading, isBold }: SheetOptions<T> = {},
) {
  return [
    ...(heading ? [...heading.map((line) => [bold(line)]), []] : []),
    columns.map((c) => bold(c.header)),
    ...rows.map((row) =>
      columns.map((c) => {
        const value = c.value(row) ?? null;
        return value !== null && isBold?.(row) ? bold(value) : value;
      }),
    ),
  ];
}

export async function downloadXlsx<T>(
  fileName: string,
  rows: T[],
  columns: CsvColumn<T>[],
  options?: SheetOptions<T>,
) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const name = fileName.endsWith(XLSX_EXTENSION) ? fileName : `${fileName}${XLSX_EXTENSION}`;
  await writeXlsxFile(toSheetRows(rows, columns, options)).toFile(name);
}
