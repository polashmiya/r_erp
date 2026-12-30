import { formatDate, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import type { AnalysisColumn, AnalysisRow } from './types';

const NUMBERS = {
  money: (value: number) => formatMoney(value, { symbol: false }),
  quantity: formatQuantity,
  percent: formatPercent,
};

export const isNumeric = ({ format }: AnalysisColumn) => !!format && format !== 'date';

export function formatValue({ format }: AnalysisColumn, value: AnalysisRow[string]): string {
  if (format === 'date') return formatDate(value);
  if (format) return value ? NUMBERS[format](Number(value)) : '—';
  return value ? String(value).trim() : '';
}
