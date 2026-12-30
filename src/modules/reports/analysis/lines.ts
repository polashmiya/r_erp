import { sumRows } from './columns';
import { GROUP_FIELDS, GROUP_SEPARATOR } from './constants';
import type {
  AnalysisColumn,
  AnalysisLine,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  Dimension,
} from './types';

const CLASS_FIELDS = ['Department', 'Category', 'SubCategory', 'MinorCategory'];

const detailFields = (report: AnalysisReport): Record<Dimension, string[]> => ({
  document: [report.documents.field],
  supplier: ['Supplier'],
  user: ['User'],
  department: CLASS_FIELDS.slice(0, 1),
  category: CLASS_FIELDS.slice(0, 2),
  subCategory: CLASS_FIELDS.slice(0, 3),
  minorCategory: CLASS_FIELDS,
  item: [...CLASS_FIELDS, 'ItemName'],
});

export function toLines(
  report: AnalysisReport,
  { group, mode }: Pick<AnalysisValues, 'group' | 'mode'>,
  columns: AnalysisColumn[],
  rows: AnalysisRow[],
  subtotal: string,
  before = 0,
): AnalysisLine[] {
  let serial = before;
  const toLine = (row: AnalysisRow): AnalysisLine => {
    serial += 1;
    return { kind: 'row', key: String(serial), serial, row };
  };
  if (!group) return rows.map(toLine);

  const fields = mode === 'details' ? detailFields(report)[group] : GROUP_FIELDS;
  const groups = new Map<string, AnalysisRow[]>();
  for (const row of rows) {
    const label = fields
      .map((field) => row[field])
      .filter(Boolean)
      .join(GROUP_SEPARATOR);
    groups.set(label, [...(groups.get(label) ?? []), row]);
  }

  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([label, part]) => [
      { kind: 'group' as const, key: `group-${label}`, label: label || '—' },
      ...part.map(toLine),
      {
        kind: 'total' as const,
        key: `total-${label}`,
        label: subtotal,
        sums: sumRows(columns, part),
      },
    ]);
}
