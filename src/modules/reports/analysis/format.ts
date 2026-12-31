import { MONTH_FORMAT } from '@/kits/reports';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatPercent,
  formatQuantity,
} from '@/shared/utils';
import type { AnalysisColumn, AnalysisReport, AnalysisRow, AnalysisValues } from './types';

const NUMBERS = {
  money: (value: number) => formatMoney(value, { symbol: false }),
  quantity: formatQuantity,
  percent: formatPercent,
};

const DATES: AnalysisColumn['format'][] = ['date', 'dateTime', 'month'];

export const isDate = ({ format }: AnalysisColumn) => DATES.includes(format);

export const isNumeric = (column: AnalysisColumn) => !!column.format && !isDate(column);

export const formatDays = (days: string[], format?: string) =>
  days.map((day) => formatDate(day, format)).join(' – ');

export const formatPeriod = ({ dates }: AnalysisReport, { period, mode }: AnalysisValues) =>
  formatDays(
    dates ? period.slice(dates === 'none' ? 2 : 1) : period,
    mode === 'months' ? MONTH_FORMAT : undefined,
  );

export function formatValue(
  { format, isSigned }: AnalysisColumn,
  value: AnalysisRow[string],
): string {
  if (format === 'date') return formatDate(value);
  if (format === 'dateTime') return formatDateTime(value);
  if (format === 'month') return formatDate(value, MONTH_FORMAT);
  if (format) {
    const sign = isSigned && Number(value) > 0 ? '+' : '';
    return value ? sign + NUMBERS[format](Number(value)) : '—';
  }
  return value ? String(value).trim() : '';
}
