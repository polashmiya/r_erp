import { roundAmount as round } from '@/kits/documents';
import type { ItemDisposeItemDto, StockLine, StockSource } from './types';

export const stockKeyOf = ({ warehouseId, asOfDate }: StockSource) => `${warehouseId}|${asOfDate}`;

export const codeOf = (item: Pick<ItemDisposeItemDto, 'Barcode' | 'ItemCode'>) =>
  item.Barcode?.trim() || item.ItemCode?.trim() || '';

export const availableOf = (item: Pick<ItemDisposeItemDto, 'CurrentStock' | 'PendingQty'>) =>
  round(item.CurrentStock - item.PendingQty);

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

export function lineAmounts(line: StockLine) {
  const qty = line.Qty ?? 0;
  return {
    qty,
    after: round(line.CurrentStock - qty),
    cost: round(qty * line.AverageCostPrice),
    sales: round(qty * line.SalesPrice),
  };
}

export function sumLines(lines: StockLine[]) {
  const amounts = lines.map(lineAmounts);
  const sum = (key: 'qty' | 'cost' | 'sales') =>
    round(amounts.reduce((total, line) => total + line[key], 0));
  return { items: lines.length, qty: sum('qty'), cost: sum('cost'), sales: sum('sales') };
}

export interface LineProblem {
  key: 'noQty' | 'stockUnknown' | 'noStock' | 'overStock';
  max?: number;
}

export function lineProblem(line: StockLine): LineProblem | null {
  const qty = round(line.Qty ?? 0);
  if (!qty) return { key: 'noQty' };
  if (!line.stockKey) return { key: 'stockUnknown' };
  const max = availableOf(line);
  if (max <= 0) return { key: 'noStock' };
  return qty > max ? { key: 'overStock', max } : null;
}
