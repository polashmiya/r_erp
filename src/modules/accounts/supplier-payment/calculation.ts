import { roundAmount } from '@/kits/documents';
import { AMOUNT_KEYS } from './constants';
import type {
  AmountKey,
  Amounts,
  PayableGrnDto,
  PaymentFormValues,
  PaymentLine,
  PaymentMode,
  SupplierDues,
} from './types';

export type PaymentTotals = Record<AmountKey, number>;

export const NO_AMOUNTS: Amounts = {
  rowAmount: null,
  adjustmentAmount: null,
  vds: null,
  tds: null,
  discount: null,
};

const amountOf = (line: Amounts, key: AmountKey) => line[key] ?? 0;

const sum = (amounts: number[]) => roundAmount(amounts.reduce((all, amount) => all + amount, 0));

export const settledOf = (line: Amounts) => sum(AMOUNT_KEYS.map((key) => amountOf(line, key)));

export const remainingOf = (line: PaymentLine) => roundAmount(line.pendingAmount - settledOf(line));

export const isPaid = (line: Amounts) =>
  amountOf(line, 'rowAmount') > 0 || amountOf(line, 'adjustmentAmount') > 0;

export const mayEnter = (line: Amounts, key: AmountKey) => {
  if (key === 'vds' || key === 'tds') return amountOf(line, 'rowAmount') > 0;
  return key !== 'discount' || isPaid(line);
};

export const keysOf = (mode: PaymentMode, hasAdjustment: boolean): AmountKey[] =>
  mode === 'clear'
    ? ['rowAmount']
    : AMOUNT_KEYS.filter((key) => key !== 'adjustmentAmount' || hasAdjustment);

export function mergeLines(chosen: PaymentLine[], found: PayableGrnDto[]): PaymentLine[] {
  const byId = new Map(chosen.map((line) => [line.purchaseReceiveId, line]));
  const merged = found.map((grn) => {
    const kept = byId.get(grn.purchaseReceiveId);
    byId.delete(grn.purchaseReceiveId);
    return { ...NO_AMOUNTS, ...kept, ...grn };
  });
  return [...byId.values(), ...merged];
}

function tidy(line: PaymentLine): PaymentLine {
  const next = { ...line };
  for (const key of AMOUNT_KEYS) if (!mayEnter(next, key)) next[key] = null;
  return next;
}

export function withAmount(
  lines: PaymentLine[],
  line: PaymentLine,
  key: AmountKey,
  amount: number | null,
): PaymentLine[] {
  const next = tidy({ ...line, [key]: amount || null });
  const isLine = (other: PaymentLine) => other.purchaseReceiveId === line.purchaseReceiveId;
  if (!isPaid(next)) return lines.filter((other) => !isLine(other));
  return lines.some(isLine)
    ? lines.map((other) => (isLine(other) ? next : other))
    : [...lines, next];
}

export const withoutAdjustment = (lines: PaymentLine[]) =>
  lines.map((line) => tidy({ ...line, adjustmentAmount: null })).filter(isPaid);

export const payAll = (lines: PaymentLine[]): PaymentLine[] =>
  lines
    .map((line) => ({
      ...line,
      rowAmount: Math.max(roundAmount(remainingOf(line) + amountOf(line, 'rowAmount')), 0) || null,
    }))
    .filter(isPaid);

export function spreadAmount(grns: PayableGrnDto[], amount: number) {
  let left = roundAmount(amount);
  const lines: PaymentLine[] = [];
  for (const grn of grns) {
    const rowAmount = Math.min(left, roundAmount(grn.pendingAmount));
    if (rowAmount <= 0) continue;
    lines.push({ ...grn, ...NO_AMOUNTS, rowAmount });
    left = roundAmount(left - rowAmount);
  }
  return { lines, left };
}

export const totalsOf = (lines: PaymentLine[]) =>
  Object.fromEntries(
    AMOUNT_KEYS.map((key) => [key, sum(lines.map((line) => amountOf(line, key)))]),
  ) as PaymentTotals;

export const paidOut = (
  values: Partial<Pick<PaymentFormValues, 'lines' | 'advanceAmount' | 'additionalAmount'>>,
) =>
  sum([
    totalsOf(values.lines ?? []).rowAmount,
    values.advanceAmount ?? 0,
    values.additionalAmount ?? 0,
  ]);

type Owed = Pick<SupplierDues, 'header' | 'ledgerBalance'>;

export const ledgerGapOf = ({ header, ledgerBalance }: Owed) =>
  roundAmount(roundAmount(header.pendingAmount) - Math.abs(roundAmount(ledgerBalance)));

export const clearableOf = (dues: Owed) => Math.max(ledgerGapOf(dues), 0);

export type LinesProblem =
  | { key: 'noAmount' | 'noAdjustment' }
  | { key: 'overDue'; max: number; code: string }
  | { key: 'overClearable'; max: number };

export function linesProblem(
  lines: PaymentLine[],
  hasAdjustment: boolean,
  clearable?: number,
): LinesProblem | null {
  if (!lines.length) return { key: 'noAmount' };
  const over = lines.find((line) => remainingOf(line) < 0);
  if (over)
    return {
      key: 'overDue',
      max: roundAmount(over.pendingAmount),
      code: over.purchaseReceiveCode,
    };
  const totals = totalsOf(lines);
  if (hasAdjustment && !totals.adjustmentAmount) return { key: 'noAdjustment' };
  if (clearable !== undefined && totals.rowAmount > clearable)
    return { key: 'overClearable', max: clearable };
  return null;
}
