import { PERCENT_MAX, roundAmount as round, type VatMode } from '@/kits/documents';
import { HIGH_COST_RATIO } from './constants';
import type { GrnLine, ItemLine } from './types';

export interface ReturnAmounts {
  qty: number;
  freeQty: number;
  gross: number;
  discount: number;
  vat: number;
  other: number;
  net: number;
}

export interface LineProblem {
  key: string;
  max?: number;
}

export interface ReturnProblem extends LineProblem {
  item: string;
}

export const lineKey = (line: Pick<GrnLine, 'PurchaseReceiveId' | 'ItemId' | 'IsFree'>) =>
  `${line.PurchaseReceiveId}:${line.ItemId}:${line.IsFree}`;

export const isReturned = (line: { Qty: number | null }) => (line.Qty ?? 0) > 0;

export function grnAmounts(line: GrnLine): ReturnAmounts {
  const qty = line.Qty ?? 0;
  const share = line.ReceivedQty > 0 ? qty / line.ReceivedQty : 0;
  const gross = line.IsFree ? 0 : round(qty * line.CostPrice);
  const discount = round(line.GrnLineDiscount * share);
  const vat = round(line.GrnLineVat * share);
  const other = round(line.GrnLineOtherCost * share);
  const addedVat = line.GrnVatMode === 2 ? vat : 0;
  return {
    qty: line.IsFree ? 0 : qty,
    freeQty: line.IsFree ? qty : 0,
    gross,
    discount,
    vat,
    other,
    net: round(gross - discount + addedVat + other),
  };
}

export function itemAmounts(line: ItemLine, vatMode: VatMode): ReturnAmounts {
  const qty = line.Qty ?? 0;
  const gross = round(qty * (line.CostPrice ?? 0));
  const rate = line.VatPercent ?? 0;
  const vat = [0, round((gross * rate) / (100 + rate)), round((gross * rate) / 100)][vatMode]!;
  const net = round(gross + (vatMode === 2 ? vat : 0));
  return { qty, freeQty: 0, gross, discount: 0, vat, other: 0, net };
}

export function sumAmounts(amounts: ReturnAmounts[]): ReturnAmounts {
  const sum = { qty: 0, freeQty: 0, gross: 0, discount: 0, vat: 0, other: 0, net: 0 };
  for (const line of amounts)
    for (const key of Object.keys(sum) as (keyof ReturnAmounts)[]) sum[key] += line[key];
  return sum;
}

export const grnVatMode = (lines: GrnLine[]): VatMode =>
  lines.find((line) => isReturned(line) && line.GrnVatMode)?.GrnVatMode ?? 0;

export const isOtherVat = (line: GrnLine, vatMode: VatMode) =>
  !!line.GrnVatMode && !!vatMode && line.GrnVatMode !== vatMode;

export function maxReturnQty(line: GrnLine, lines: GrnLine[]) {
  const key = lineKey(line);
  const others = lines
    .filter((other) => other.ItemId === line.ItemId && lineKey(other) !== key)
    .reduce((qty, other) => qty + (other.Qty ?? 0), 0);
  const stockLeft = line.CurrentStock - line.PendingReturnQty - others;
  return Math.max(0, round(Math.min(line.ReturnableQty, line.MaxReturnQty, stockLeft)));
}

export function grnLineProblem(
  line: GrnLine,
  max: number,
  vatMode: VatMode,
  returnDate?: string | null,
): LineProblem | null {
  const qty = line.Qty ?? 0;
  if (!qty) return null;
  if (isOtherVat(line, vatMode)) return { key: 'otherVat' };
  if (qty > max) return { key: max < line.ReturnableQty ? 'stock' : 'returnable', max };
  if (returnDate && returnDate < line.GrnDate.slice(0, 10)) return { key: 'beforeGrn' };
  return null;
}

export function itemLineProblem(line: ItemLine, vatMode: VatMode): LineProblem | null {
  const qty = line.Qty ?? 0;
  if (qty <= 0) return { key: 'qty' };
  if (line.WholeQty && !Number.isInteger(qty)) return { key: 'wholeQty' };
  if (qty > line.Stock) return { key: 'stock', max: line.Stock };
  if (!line.CostPrice) return { key: 'cost' };
  if (vatMode && (line.VatPercent ?? 0) > PERCENT_MAX) return { key: 'vat' };
  return null;
}

export function firstProblem<Line extends { ItemName: string }>(
  lines: Line[],
  problemOf: (line: Line) => LineProblem | null,
): ReturnProblem | null {
  for (const line of lines) {
    const problem = problemOf(line);
    if (problem) return { ...problem, item: line.ItemName };
  }
  return null;
}

export const isCostHigh = ({ LastCost, CostPrice }: ItemLine) =>
  LastCost > 0 && (CostPrice ?? 0) > LastCost * HIGH_COST_RATIO;

export function mergeLines(chosen: GrnLine[], found: GrnLine[]): GrnLine[] {
  const byKey = new Map(chosen.map((line) => [lineKey(line), line]));
  const merged = found.map((line) => {
    const kept = byKey.get(lineKey(line));
    if (!kept) return line;
    byKey.delete(lineKey(line));
    return { ...line, Qty: kept.Qty };
  });
  return [...byKey.values(), ...merged];
}

export function withQty(lines: GrnLine[], line: GrnLine, Qty: number | null): GrnLine[] {
  const key = lineKey(line);
  return lines.some((other) => lineKey(other) === key)
    ? lines.map((other) => (lineKey(other) === key ? { ...line, Qty } : other))
    : [...lines, { ...line, Qty }];
}

export function returnAll(lines: GrnLine[]): GrnLine[] {
  const chosenMode = grnVatMode(lines);
  return lines.reduce<GrnLine[]>((all, line) => {
    const max = isOtherVat(line, chosenMode || grnVatMode(all)) ? 0 : maxReturnQty(line, all);
    return max > 0 ? [...all, { ...line, Qty: max }] : all;
  }, []);
}
