import { MONTH_FORMAT } from '@/kits/reports';
import { formatDate, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import type { AnalysisColumn, AnalysisRow } from './types';

const NUMBERS = {
  money: (value: number) => formatMoney(value, { symbol: false }),
  quantity: formatQuantity,
  percent: formatPercent,
};

export const isDate = ({ format }: AnalysisColumn) => format === 'date' || format === 'month';

export const isNumeric = (column: AnalysisColumn) => !!column.format && !isDate(column);

export function formatValue({ format }: AnalysisColumn, value: AnalysisRow[string]): string {
  if (format === 'date') return formatDate(value);
  if (format === 'month') return formatDate(value, MONTH_FORMAT);
  if (format) return value ? NUMBERS[format](Number(value)) : '—';
  return value ? String(value).trim() : '';
}
