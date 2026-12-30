import { roundAmount as round } from '@/kits/documents';
import type { StockChangeKind } from './constants';
import type { ChangeSums } from './totals';
import type { ItemDisposeItemDto, StockLine, StockSource } from './types';

export const stockKeyOf = ({ warehouseId, asOfDate }: StockSource) => `${warehouseId}|${asOfDate}`;

export const codeOf = (item: Pick<ItemDisposeItemDto, 'Barcode' | 'ItemCode'>) =>
  item.Barcode?.trim() || item.ItemCode?.trim() || '';

export const availableOf = (
  kind: StockChangeKind,
  item: Pick<ItemDisposeItemDto, 'CurrentStock' | 'PendingQty'>,
) => (kind === 'stockAdjustment' ? item.CurrentStock : round(item.CurrentStock - item.PendingQty));

export function withStock(
  lines: StockLine[],
  stockKey: string,
  items?: ItemDisposeItemDto[],
): StockLine[] {
  const found = new Map(items?.map((item) => [item.ItemId, item]));
  return lines.map((line) => {
    if (line.stockKey === stockKey) return line;
    if (!items) return { ...line, stockKey: undefined };
    const { CurrentStock = 0, PendingQty = 0 } = found.get(line.ItemId) ?? {};
    return { ...line, CurrentStock, PendingQty, stockKey };
  });
}

export function lineAmounts(kind: StockChangeKind, line: StockLine) {
  const entered = line.Qty ?? 0;
  const isCounted = line.Qty !== null && !!line.stockKey;
  const change = isCounted ? round(entered - line.CurrentStock) : 0;
  const qty = kind === 'stockAdjustment' ? change : entered;
  return {
    qty,
    result: kind === 'stockAdjustment' ? change : round(line.CurrentStock - entered),
    cost: round(qty * line.AverageCostPrice),
    sales: round(qty * line.SalesPrice),
  };
}

export function sumLines(kind: StockChangeKind, lines: StockLine[]): ChangeSums {
  const amounts = lines.map((line) => lineAmounts(kind, line));
  const sum = <Row>(rows: Row[], valueOf: (row: Row) => number) =>
    round(rows.reduce((total, row) => total + valueOf(row), 0));
  return {
    items: lines.length,
    ...(kind === 'stockAdjustment' && {
      systemStock: sum(lines, (line) => line.CurrentStock),
      physicalStock: sum(lines, (line) => line.Qty ?? 0),
    }),
    qty: sum(amounts, (line) => line.qty),
    cost: sum(amounts, (line) => line.cost),
    sales: sum(amounts, (line) => line.sales),
  };
}

export interface LineProblem {
  key: 'noQty' | 'noCount' | 'decimals' | 'wholeQty' | 'stockUnknown' | 'noStock' | 'overStock';
  max?: number;
}

export function qtyProblem(
  kind: StockChangeKind,
  { Qty, IsNoDecimalQty }: Pick<StockLine, 'Qty' | 'IsNoDecimalQty'>,
): LineProblem | null {
  if (kind === 'stockAdjustment' && (Qty === null || !(Qty >= 0))) return { key: 'noCount' };
  if (kind === 'itemDispose' && !(Number(Qty) > 0)) return { key: 'noQty' };
  if (round(Qty) !== Qty) return { key: 'decimals' };
  return IsNoDecimalQty && !Number.isInteger(Qty) ? { key: 'wholeQty' } : null;
}

export function lineProblem(kind: StockChangeKind, line: StockLine): LineProblem | null {
  const problem = qtyProblem(kind, line);
  if (problem) return problem;
  if (!line.stockKey) return { key: 'stockUnknown' };
  if (kind === 'stockAdjustment') return null;
  const max = availableOf(kind, line);
  if (max <= 0) return { key: 'noStock' };
  return Number(line.Qty) > max ? { key: 'overStock', max } : null;
}

export const isUncounted = (line: StockLine) => line.Qty === null;

export const isDifferent = (line: StockLine) => !!lineAmounts('stockAdjustment', line).qty;

export const sameCount = ({ CurrentStock, IsNoDecimalQty }: StockLine) => {
  const stock = Math.max(0, CurrentStock);
  return IsNoDecimalQty ? Math.floor(stock) : stock;
};

export const countRest = (lines: StockLine[]) =>
  lines.map((line) => (isUncounted(line) ? { ...line, Qty: sameCount(line) } : line));

export const isNothingChanged = (lines: StockLine[]) => !lines.some(isDifferent);
