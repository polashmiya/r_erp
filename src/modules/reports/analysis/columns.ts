import { CLASS_FILTERS, PARENT_FIELDS, PLACE_FILTERS } from './constants';
import type {
  AnalysisColumn,
  AnalysisMode,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  Dimension,
  FilterKey,
  Sums,
} from './types';

const labelOf = (field: string) => `analysis.${field}`;

export const text = (field: string, label = labelOf(field)): AnalysisColumn => ({ field, label });
export const date = (field: string, label?: string): AnalysisColumn => ({
  ...text(field, label),
  format: 'date',
});
export const dateTime = (field: string, label?: string): AnalysisColumn => ({
  ...text(field, label),
  format: 'dateTime',
});
export const month = (field: string): AnalysisColumn => ({ ...text(field), format: 'month' });
export const price = (field: string, label?: string): AnalysisColumn => ({
  ...text(field, label),
  format: 'money',
});
export const stock = (field: string, label?: string): AnalysisColumn => ({
  ...text(field, label),
  format: 'quantity',
});
export const money = (field: string, label?: string): AnalysisColumn => ({
  ...price(field, label),
  isSum: true,
});
export const quantity = (field: string, label?: string): AnalysisColumn => ({
  ...stock(field, label),
  isSum: true,
});
export const main = (column: AnalysisColumn): AnalysisColumn => ({ ...column, isMain: true });
export const optional = (column: AnalysisColumn): AnalysisColumn => ({
  ...column,
  isOptional: true,
});
export const signed = (column: AnalysisColumn): AnalysisColumn => ({ ...column, isSigned: true });
export const documentNo = (field: string, documentId: string): AnalysisColumn => ({
  ...text(field),
  documentId,
});

export const percent = (field: string, totalOf: (sums: Sums) => number): AnalysisColumn => ({
  ...text(field),
  format: 'percent',
  totalOf,
});

export const shareOf = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);

export const profitOf = (cost: number, sale: number) => ({
  CostGP: shareOf(sale - cost, cost),
  SaleGP: shareOf(sale - cost, sale),
});

export const profitShares = (cost: string, sale: string) =>
  (['CostGP', 'SaleGP'] as const).map((field) =>
    percent(field, (sums) => profitOf(sums[cost]!, sums[sale]!)[field]),
  );

const DIMENSION_FILTERS: Record<Dimension, FilterKey[]> = {
  document: ['documentIds'],
  supplier: ['supplierIds'],
  user: ['userIds'],
  department: CLASS_FILTERS.slice(0, 1),
  category: CLASS_FILTERS.slice(0, 2),
  subCategory: CLASS_FILTERS.slice(0, 3),
  minorCategory: [...CLASS_FILTERS],
  item: [...CLASS_FILTERS, 'itemIds'],
  customer: ['customerIds'],
  method: ['paymentMethodIds'],
  branch: ['branchIds'],
  counter: ['counterIds'],
  day: [],
  month: [],
  year: [],
};

type Shape = Pick<AnalysisValues, 'view' | 'mode' | 'group'>;

export function filtersOf(report: AnalysisReport, { view, mode }: Shape): FilterKey[] {
  if (report.filters)
    return report.filters.filter((key) => key !== 'transactionTypeIds' || mode === 'details');
  if (mode === 'movement') return DIMENSION_FILTERS.document;
  return mode === 'months' ? [...PLACE_FILTERS] : [...PLACE_FILTERS, ...DIMENSION_FILTERS[view]];
}

export function singleFilterOf(
  { required }: AnalysisReport,
  mode: AnalysisMode,
): FilterKey | undefined {
  if (mode === 'movement') return 'documentIds';
  return mode === 'details' ? required?.filter : undefined;
}

export const modesOf = ({
  isSummaryOnly,
  invoices,
  months,
  movement,
}: AnalysisReport): AnalysisMode[] => [
  'summary',
  ...(isSummaryOnly ? [] : ['details' as const]),
  ...(invoices ? ['invoices' as const] : []),
  ...(months ? ['months' as const] : []),
  ...(movement ? ['movement' as const] : []),
];

export const modeLabel = ({ detailsLabel }: AnalysisReport, mode: AnalysisMode) =>
  (mode === 'details' && detailsLabel) || `analysis.${mode}`;

export const factsOf = ({ ledger, movement }: AnalysisReport, mode: AnalysisMode) =>
  (mode === 'details' ? ledger?.facts : mode === 'movement' && movement?.facts) || [];

export const viewsOf = (report: AnalysisReport, mode: AnalysisMode) =>
  Object.keys((mode === 'months' && report.months?.views) || report.views) as Dimension[];

export const firstView = (report: AnalysisReport, mode: AnalysisMode = 'summary') =>
  viewsOf(report, mode)[0]!;

export function groupsOf(report: AnalysisReport, { view, mode }: Shape): Dimension[] {
  if (mode === 'movement') return [];
  return mode === 'months' ? ['month', view] : report.groupsOf(view, mode);
}

export const measuresOf = (report: AnalysisReport, { view, mode }: Shape) =>
  mode === 'summary' || mode === 'details'
    ? report.measures.filter(({ isCount }) => !isCount || view !== 'document')
    : [];

export const idFilterOf = (view: Dimension) => DIMENSION_FILTERS[view].at(-1)!;

const isClass = (view: Dimension) => DIMENSION_FILTERS[view][0] === CLASS_FILTERS[0];

export const dimensionLabel = (report: AnalysisReport, dimension: Dimension) =>
  dimension === 'document'
    ? `analysis.${report.documents?.key ?? report.key}.document`
    : `analysis.by.${dimension}`;

const FILTER_DIMENSIONS: Partial<Record<FilterKey, Dimension>> = {
  documentIds: 'document',
  supplierIds: 'supplier',
  userIds: 'user',
  departmentIds: 'department',
  categoryIds: 'category',
  subCategoryIds: 'subCategory',
  minorCategoryIds: 'minorCategory',
  itemIds: 'item',
  customerIds: 'customer',
};

export const filterLabel = (report: AnalysisReport, filter: FilterKey) => {
  const dimension = FILTER_DIMENSIONS[filter];
  return dimension ? dimensionLabel(report, dimension) : `analysis.${filter}`;
};

export function columnsOf(report: AnalysisReport, { view, mode, group }: Shape): AnalysisColumn[] {
  if (mode === 'details') return report.detailColumns;
  if (mode === 'invoices') return report.invoices ?? [];
  if (mode === 'movement') return report.movement?.columns ?? [];
  const label = dimensionLabel(report, view);
  if (mode === 'months')
    return [
      ...(group === 'month' ? [] : [month('MonthKey')]),
      ...(group === view ? [] : [text('GroupName', label)]),
      ...(report.months?.columns ?? []),
    ];
  const name = text('DimName', label);
  if (view === 'document')
    return [
      { ...name, documentId: report.documents?.idField ?? 'DimId', isDrill: true },
      ...(report.documentColumns ?? []),
      ...report.amountColumns,
    ];
  const parents = isClass(view) ? PARENT_FIELDS.slice(0, DIMENSION_FILTERS[view].length - 1) : [];
  return [
    ...parents.map((field) => ({ ...text(field), isOptional: true })),
    { ...name, isDrill: true },
    ...(view === 'item' ? (report.itemColumns ?? []) : []),
    ...(report.countColumn ? [report.countColumn] : []),
    ...report.amountColumns,
  ];
}

export const filledColumns = (columns: AnalysisColumn[], rows: AnalysisRow[]) =>
  columns.filter(({ field, isOptional }) => !isOptional || rows.some((row) => row[field]));

export const sumRows = (columns: AnalysisColumn[], rows: AnalysisRow[]): Sums =>
  Object.fromEntries(
    columns
      .filter((column) => column.isSum)
      .map(({ field }) => [field, rows.reduce((sum, row) => sum + Number(row[field] ?? 0), 0)]),
  );

export const footerOf = <Footer = AnalysisRow>(row?: AnalysisRow) =>
  (JSON.parse(String(row?.FooterJson || '[]')) as Footer[])[0];

export const totalOf = ({ field, isSum, totalOf: ratio }: AnalysisColumn, sums: Sums) =>
  isSum ? sums[field] : ratio?.(sums);
