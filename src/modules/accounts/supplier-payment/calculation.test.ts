import { describe, expect, it } from 'vitest';
import {
  clearableOf,
  keysOf,
  ledgerGapOf,
  linesProblem,
  mayEnter,
  mergeLines,
  paidOut,
  payAll,
  remainingOf,
  spreadAmount,
  totalsOf,
  withAmounts,
  withoutAdjustment,
} from './calculation';
import { dues, grn, line, otherGrn } from './fixtures';

const paid = { ...line, rowAmount: 500, vds: 20, discount: 30 };

describe('a payment line', () => {
  it('leaves what is not settled', () => {
    expect(remainingOf(paid)).toBe(150);
    expect(remainingOf({ ...line, rowAmount: 700.1 })).toBe(-0.1);
  });

  it('takes VDS and TDS with a payment, a discount also with an adjustment', () => {
    const adjusted = { ...line, adjustmentAmount: 50 };
    expect(mayEnter(line, 'rowAmount')).toBe(true);
    expect(mayEnter(line, 'discount')).toBe(false);
    expect(mayEnter(adjusted, 'vds')).toBe(false);
    expect(mayEnter(adjusted, 'discount')).toBe(true);
    expect(mayEnter(paid, 'tds')).toBe(true);
  });

  it('shows only the columns of the mode', () => {
    expect(keysOf('clear', true)).toEqual(['rowAmount']);
    expect(keysOf('cash', false)).toEqual(['rowAmount', 'vds', 'tds', 'discount']);
    expect(keysOf('bank', true)).toContain('adjustmentAmount');
  });
});

describe('withAmounts', () => {
  it('adds, changes and removes a line', () => {
    const added = withAmounts([], line, { rowAmount: 100 });
    expect(added).toEqual([{ ...line, rowAmount: 100 }]);
    expect(withAmounts(added, added[0]!, { vds: 5 })).toEqual([
      { ...line, rowAmount: 100, vds: 5 },
    ]);
    expect(withAmounts([paid], paid, { rowAmount: null })).toEqual([]);
  });

  it('drops VDS when only the adjustment is left', () => {
    const both = { ...paid, adjustmentAmount: 50 };
    expect(withAmounts([both], both, { rowAmount: 0 })).toEqual([
      { ...line, adjustmentAmount: 50, discount: 30 },
    ]);
    expect(withoutAdjustment([{ ...line, adjustmentAmount: 50, discount: 30 }])).toEqual([]);
  });
});

describe('mergeLines', () => {
  it('keeps chosen lines that the search no longer finds', () => {
    const merged = mergeLines([paid], [otherGrn]);
    expect(merged.map((row) => row.purchaseReceiveId)).toEqual([7, 8]);
    expect(mergeLines([paid], [grn, otherGrn])[0]).toEqual(paid);
  });
});

describe('payAll and spreadAmount', () => {
  it('fills the rest of every GRN', () => {
    const lines = payAll(mergeLines([paid], [grn, otherGrn]));
    expect(lines.map((row) => row.rowAmount)).toEqual([650, 300.5]);
    expect(lines.map(remainingOf)).toEqual([0, 0]);
  });

  it('spreads an amount over the GRNs in order', () => {
    const some = spreadAmount([grn, otherGrn], 800);
    expect(some.lines.map((row) => row.rowAmount)).toEqual([700, 100]);
    expect(some.left).toBe(0);
    expect(spreadAmount([grn, otherGrn], 1100).left).toBe(99.5);
  });
});

describe('totals', () => {
  it('adds up the columns', () => {
    const lines = [paid, { ...line, ...otherGrn, rowAmount: 0.1, tds: 0.2 }];
    expect(totalsOf(lines)).toEqual({
      rowAmount: 500.1,
      adjustmentAmount: 0,
      vds: 20,
      tds: 0.2,
      discount: 30,
    });
    expect(paidOut({ lines, advanceAmount: 10, additionalAmount: null })).toBe(510.1);
  });

  it('clears only what the ledger no longer holds', () => {
    expect(ledgerGapOf(dues)).toBe(100);
    expect(clearableOf({ ...dues, ledgerBalance: 1200 })).toBe(0);
  });
});

describe('linesProblem', () => {
  it('names what is wrong', () => {
    expect(linesProblem([], false)).toEqual({ key: 'noAmount' });
    expect(linesProblem([paid], false)).toBeNull();
    expect(linesProblem([paid], true)).toEqual({ key: 'noAdjustment' });
    expect(linesProblem([{ ...paid, rowAmount: 800 }], false)).toEqual({
      key: 'overDue',
      max: 700,
      code: 'GRN-ZZT-7',
    });
    expect(linesProblem([paid], false, 100)).toEqual({ key: 'overClearable', max: 100 });
  });
});
