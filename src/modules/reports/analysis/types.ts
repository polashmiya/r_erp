import type { Period } from '@/kits/reports';
import type { FILTER_KEYS } from './constants';
import type { StatementLine } from './statement';

export type FilterKey = (typeof FILTER_KEYS)[number];

export type Dimension =
  | 'document'
  | 'supplier'
  | 'user'
  | 'department'
  | 'category'
  | 'subCategory'
  | 'minorCategory'
  | 'item'
  | 'customer'
  | 'method'
  | 'branch'
  | 'counter'
  | 'day'
  | 'month'
  | 'year';

export type AnalysisMode = 'summary' | 'details' | 'invoices' | 'months' | 'movement';

export type AnalysisRow = Record<string, string | number | null | undefined>;

export type Sums = Record<string, number>;

export interface AnalysisColumn {
  field: string;
  label: string;
  format?: 'date' | 'dateTime' | 'month' | 'money' | 'quantity' | 'percent';
  isSum?: boolean;
  isOptional?: boolean;
  isSigned?: boolean;
  isMain?: boolean;
  isDrill?: boolean;
  documentId?: string;
  totalOf?: (sums: Sums) => number;
}

export interface AnalysisMeasure {
  id: number;
  label: string;
  isCount?: boolean;
  isDate?: boolean;
  topBy?: AnalysisMeasure[];
}

export interface AnalysisReport {
  key: string;
  fileName: string;
  url: string;
  reportTypeId?: number;
  dates?: 'none' | 'asOf';
  isSummaryOnly?: boolean;
  hasUnsold?: boolean;
  hasComparison?: boolean;
  documents?: {
    key?: string;
    url: string;
    param: string;
    field: string;
    within?: FilterKey[];
    viewPath?: string;
    idField?: string;
  };
  users?: string;
  filters?: readonly FilterKey[];
  noIds?: string;
  viewParam?: string;
  required?: { filter: FilterKey; max: number; isOneByOne?: boolean };
  statement?: {
    title: string;
    toLines: (row: AnalysisRow | undefined, isVatDeducted: boolean) => StatementLine[];
    hasVatChoice?: boolean;
  };
  rowIds?: Partial<Record<FilterKey, string>>;
  toRow?: (row: AnalysisRow, shape: Pick<AnalysisValues, 'view' | 'group'>) => AnalysisRow;
  views: Partial<Record<Dimension, number>>;
  groups: Partial<Record<Dimension, number>>;
  groupsOf: (view: Dimension, mode: AnalysisMode) => Dimension[];
  itemsOf?: (row: AnalysisRow) => AnalysisRow[];
  extra?: (values: AnalysisValues) => Record<string, unknown>;
  measures: AnalysisMeasure[];
  documentColumns?: AnalysisColumn[];
  countColumn?: AnalysisColumn;
  amountColumns: AnalysisColumn[];
  itemColumns?: AnalysisColumn[];
  detailColumns: AnalysisColumn[];
  detailsLabel?: string;
  invoices?: AnalysisColumn[];
  months?: {
    url: string;
    views: Partial<Record<Dimension, number>>;
    columns: AnalysisColumn[];
  };
  ledger?: { url: string; facts: AnalysisColumn[] };
  movement?: { url: string; columns: AnalysisColumn[]; facts: AnalysisColumn[] };
}

export type AnalysisValues = Partial<Record<FilterKey, number[]>> & {
  period: Period;
  comparePeriod?: Period;
  view: Dimension;
  mode: AnalysisMode;
  group?: Dimension;
  measure?: number;
  min?: number;
  max?: number;
  topBy?: number;
  topCount?: number;
  limitPeriod?: Period;
  withUnsold?: boolean;
};

export interface AnalysisPaging {
  page: number;
  pageSize: number;
}

export type AnalysisLine =
  | { kind: 'group'; key: string; label: string }
  | { kind: 'row'; key: string; serial: number; row: AnalysisRow }
  | { kind: 'total'; key: string; label: string; sums: Sums };
