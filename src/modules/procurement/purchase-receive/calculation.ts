import { DECIMALS, PERCENT_MAX } from './constants';
import type { AmountType, ReceiveLine, VatMode } from './types';

export type LineProblem =
  | 'qty'
  | 'wholeQty'
  | 'discountPercent'
  | 'discountAmount'
  | 'vatPercent'
  | 'vatAmount'
  | 'freeQty';

const SCALE = 10 ** DECIMALS;

export const round = (value: number | null | undefined) =>
  Math.round(((value ?? 0) + Number.EPSILON) * SCALE) / SCALE;

const partOf = (base: number, type: AmountType, value: number | null) =>
  round(type === 'Percent' ? (base * (value ?? 0)) / 100 : value);

export function calculateLine(line: ReceiveLine, vatMode: VatMode) {
  const qty = line.Qty ?? 0;
  const gross = round(qty * (line.CostPrice ?? 0));
  const discount = partOf(gross, line.DiscountType, line.DiscountValue);
  const total = Math.max(0, round(gross - discount));
  const rate = line.VatValue ?? 0;
  const includedVat = line.VatType === 'Percent' ? round((total * rate) / (100 + rate)) : rate;
  const vat = [0, includedVat, partOf(total, line.VatType, rate)][vatMode]!;
  const other = partOf(total, line.OtherCostType, line.OtherCostValue);
  const unitCost = qty > 0 ? (total - (vatMode === 1 ? vat : 0)) / qty : 0;
  const profit = (line.SalePrice ?? 0) - unitCost;

  return {
    gross,
    discount,
    total,
    vat,
    other,
    net: round(total + (vatMode === 2 ? vat : 0) + other),
    marginOnSale: line.SalePrice ? (profit / line.SalePrice) * 100 : null,
    marginOnCost: unitCost > 0 && line.SalePrice ? (profit / unitCost) * 100 : null,
  };
}

export function sumLines(lines: ReceiveLine[], vatMode: VatMode) {
  const sum = { qty: 0, freeQty: 0, gross: 0, discount: 0, total: 0, vat: 0, other: 0, net: 0 };
  for (const line of lines) {
    const amounts = calculateLine(line, vatMode);
    sum.qty += line.Qty ?? 0;
    sum.freeQty += line.FreeItems.reduce((qty, free) => qty + (free.Qty ?? 0), 0);
    sum.gross += amounts.gross;
    sum.discount += amounts.discount;
    sum.total += amounts.total;
    sum.vat += amounts.vat;
    sum.other += amounts.other;
    sum.net += amounts.net;
  }
  return sum;
}

export function lineProblem(line: ReceiveLine, vatMode: VatMode): LineProblem | null {
  const { gross, total } = calculateLine(line, vatMode);
  const discount = line.DiscountValue ?? 0;
  const vat = line.VatValue ?? 0;
  if (!line.Qty || line.Qty <= 0) return 'qty';
  if (line.WholeQty && !Number.isInteger(line.Qty)) return 'wholeQty';
  if (line.DiscountType === 'Percent' && discount > PERCENT_MAX) return 'discountPercent';
  if (line.DiscountType === 'Amount' && round(discount) > gross) return 'discountAmount';
  if (vatMode && line.VatType === 'Percent' && vat > PERCENT_MAX) return 'vatPercent';
  if (vatMode && line.VatType === 'Amount' && round(vat) > total) return 'vatAmount';
  if (line.FreeItems.some((free) => !free.Qty || free.Qty <= 0)) return 'freeQty';
  return null;
}

export interface BatchChange {
  field: 'Discount' | 'Vat' | 'OtherCost';
  mode: 'percent' | 'amount' | 'split';
  value: number;
}

export function applyToLines(
  lines: ReceiveLine[],
  itemIds: number[],
  { field, mode, value }: BatchChange,
): ReceiveLine[] {
  const chosen = lines.filter((line) => itemIds.includes(line.ItemId));
  const totalQty = chosen.reduce((qty, line) => qty + (line.Qty || 1), 0);
  return lines.map((line) =>
    chosen.includes(line)
      ? {
          ...line,
          [`${field}Type`]: mode === 'percent' ? 'Percent' : 'Amount',
          [`${field}Value`]: round(mode === 'split' ? (value * (line.Qty || 1)) / totalQty : value),
        }
      : line,
  );
}

export const withDefaultVat = (lines: ReceiveLine[]): ReceiveLine[] =>
  lines.map((line) =>
    !line.VatValue && line.DefaultVat > 0
      ? { ...line, VatType: 'Percent', VatValue: line.DefaultVat }
      : line,
  );

export function receiveProblem(lines: ReceiveLine[], vatMode: VatMode) {
  const line = lines.find((item) => !item.CostPrice);
  if (line) return { key: 'cost', line };
  return sumLines(lines, vatMode).net > 0 ? null : { key: 'net' };
}
