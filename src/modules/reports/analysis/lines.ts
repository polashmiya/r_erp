import { date, month, sumRows } from './columns';
import { GROUP_FIELDS, GROUP_SEPARATOR } from './constants';
import { formatValue } from './format';
import type {
  AnalysisColumn,
  AnalysisLine,
  AnalysisMode,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  Dimension,
} from './types';

const CLASS_FIELDS = ['Department', 'Category', 'SubCategory', 'MinorCategory'];

const detailFields = (report: AnalysisReport): Record<Dimension, string[]> => ({
  document: report.documents ? [report.documents.field] : [],
  supplier: ['Supplier'],
  user: ['User'],
  department: CLASS_FIELDS.slice(0, 1),
  category: CLASS_FIELDS.slice(0, 2),
  subCategory: CLASS_FIELDS.slice(0, 3),
  minorCategory: CLASS_FIELDS,
  item: [...CLASS_FIELDS, 'ItemName'],
  customer: ['CustomerName'],
  method: ['PayType'],
  branch: ['BranchName'],
  counter: ['CounterName'],
  day: ['TransactionDate'],
  month: ['MonthKey'],
  year: ['YearName'],
});

const DATE_GROUPS: Partial<Record<Dimension, AnalysisColumn>> = {
  day: date('TransactionDate'),
  month: month('MonthKey'),
};

function groupFields(report: AnalysisReport, group: Dimension, mode: AnalysisMode) {
  if (mode === 'details' || DATE_GROUPS[group]) return detailFields(report)[group];
  return mode === 'months' ? ['GroupName'] : GROUP_FIELDS;
}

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

  const fields = groupFields(report, group, mode);
  const dateColumn = DATE_GROUPS[group];
  const titleOf = (label: string) => (dateColumn ? formatValue(dateColumn, label) : label) || '—';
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
      { kind: 'group' as const, key: `group-${label}`, label: titleOf(label) },
      ...part.map(toLine),
      {
        kind: 'total' as const,
        key: `total-${label}`,
        label: subtotal,
        sums: sumRows(columns, part),
      },
    ]);
}
