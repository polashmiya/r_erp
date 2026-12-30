import { CLASS_FILTERS, PARENT_FIELDS } from './constants';
import type {
  AnalysisColumn,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  Dimension,
  FilterKey,
  Sums,
} from './types';

const labelOf = (field: string) => `analysis.${field}`;

export const text = (field: string, label = labelOf(field)): AnalysisColumn => ({ field, label });
export const date = (field: string): AnalysisColumn => ({ ...text(field), format: 'date' });
export const price = (field: string): AnalysisColumn => ({ ...text(field), format: 'money' });
export const stock = (field: string): AnalysisColumn => ({ ...text(field), format: 'quantity' });
export const money = (field: string): AnalysisColumn => ({ ...price(field), isSum: true });
export const quantity = (field: string): AnalysisColumn => ({ ...stock(field), isSum: true });
export const documentNo = (field: string, documentId: string): AnalysisColumn => ({
  ...text(field),
  documentId,
});

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);

export const profitShares = (cost: string, sale: string): AnalysisColumn[] => [
  {
    ...text('CostGP'),
    format: 'percent',
    totalOf: (sums) => share(sums[sale]! - sums[cost]!, sums[cost]!),
  },
  {
    ...text('SaleGP'),
    format: 'percent',
    totalOf: (sums) => share(sums[sale]! - sums[cost]!, sums[sale]!),
  },
];

const DIMENSION_FILTERS: Record<Dimension, FilterKey[]> = {
  document: ['documentIds'],
  supplier: ['supplierIds'],
  user: ['userIds'],
  department: CLASS_FILTERS.slice(0, 1),
  category: CLASS_FILTERS.slice(0, 2),
  subCategory: CLASS_FILTERS.slice(0, 3),
  minorCategory: [...CLASS_FILTERS],
  item: [...CLASS_FILTERS, 'itemIds'],
};

export const filtersOf = (view: Dimension) => DIMENSION_FILTERS[view];

export const idFilterOf = (view: Dimension) => DIMENSION_FILTERS[view].at(-1)!;

const isClass = (view: Dimension) => DIMENSION_FILTERS[view][0] === CLASS_FILTERS[0];

export const dimensionLabel = (report: AnalysisReport, dimension: Dimension) =>
  dimension === 'document' ? `analysis.${report.key}.document` : `analysis.by.${dimension}`;

const FILTER_DIMENSIONS: Partial<Record<FilterKey, Dimension>> = {
  documentIds: 'document',
  supplierIds: 'supplier',
  userIds: 'user',
  departmentIds: 'department',
  categoryIds: 'category',
  subCategoryIds: 'subCategory',
  minorCategoryIds: 'minorCategory',
  itemIds: 'item',
};

export const filterLabel = (report: AnalysisReport, filter: FilterKey) => {
  const dimension = FILTER_DIMENSIONS[filter];
  return dimension ? dimensionLabel(report, dimension) : `analysis.${filter}`;
};

export function columnsOf(
  report: AnalysisReport,
  { view, mode }: Pick<AnalysisValues, 'view' | 'mode'>,
): AnalysisColumn[] {
  if (mode === 'details') return report.detailColumns;
  const name = text('DimName', dimensionLabel(report, view));
  if (view === 'document')
    return [{ ...name, documentId: 'DimId' }, ...report.documentColumns, ...report.amountColumns];
  const parents = isClass(view) ? PARENT_FIELDS.slice(0, filtersOf(view).length - 1) : [];
  return [
    ...parents.map((field) => ({ ...text(field), isOptional: true })),
    { ...name, isDrill: true },
    report.countColumn,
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

export const totalOf = ({ field, isSum, totalOf: ratio }: AnalysisColumn, sums: Sums) =>
  isSum ? sums[field] : ratio?.(sums);
