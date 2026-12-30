import { IMPORT_COLUMNS } from './constants';
import type { DesignImportRowDto } from './types';

type ImportColumn = keyof DesignImportRowDto;

export const importColumns = Object.keys(IMPORT_COLUMNS) as ImportColumn[];

export function toImportRows(
  table: string[][],
  headingsOf: (column: ImportColumn) => string[],
): DesignImportRowDto[] | null {
  const byHeading = new Map(
    importColumns.flatMap((column) =>
      headingsOf(column).map((heading) => [heading.toLowerCase(), column]),
    ),
  );
  const columnsOf = (row: string[]) => row.map((cell) => byHeading.get(cell.toLowerCase()));
  const start = table.findIndex((row) => columnsOf(row).includes('DesignName'));
  if (start < 0) return null;

  const columns = columnsOf(table[start]!);
  return table
    .slice(start + 1)
    .map((cells) => {
      const row = Object.fromEntries(
        importColumns.map((column) => [column, '']),
      ) as DesignImportRowDto;
      columns.forEach((column, index) => {
        if (column) row[column] = cells[index] ?? '';
      });
      return row;
    })
    .filter((row) => Object.values(row).some(Boolean));
}
