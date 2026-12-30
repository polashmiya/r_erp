import { formatMoney } from '@/shared/utils';
import type { VoucherDto, VoucherRowDto } from './types';

export const debitOf = (row: VoucherRowDto) => Math.max(row.Amount, 0);
export const creditOf = (row: VoucherRowDto) => Math.max(-row.Amount, 0);

export const moneyText = (amount: number) => (amount ? formatMoney(amount, { symbol: false }) : '');

const sumOf = (rows: VoucherRowDto[], amountOf: (row: VoucherRowDto) => number) =>
  rows.reduce((sum, row) => sum + amountOf(row), 0);

export function sheetOf({ Rows }: Pick<VoucherDto, 'Rows'>) {
  const rows = [...Rows].sort((a, b) => b.Amount - a.Amount);
  return { rows, debit: sumOf(rows, debitOf), credit: sumOf(rows, creditOf) };
}
