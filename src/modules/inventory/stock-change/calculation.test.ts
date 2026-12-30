import { describe, expect, it } from 'vitest';
import {
  availableOf,
  codeOf,
  isNothingChanged,
  lineAmounts,
  lineProblem,
  sumLines,
  withStock,
} from './calculation';
import { stockItem, stockLine } from './fixtures';

const KEY = '2|2026-12-05';

describe('stock of a line', () => {
  it('leaves out what other disposes hold, but not for a count', () => {
    expect(availableOf('itemDispose', stockItem)).toBe(3);
    expect(availableOf('stockAdjustment', stockItem)).toBe(5);
  });

  it('shows the barcode, or the code when there is none', () => {
    expect(codeOf(stockItem)).toBe('880011');
    expect(codeOf({ Barcode: ' ', ItemCode: 'ZZT-11' })).toBe('ZZT-11');
  });

  it('is replaced only for lines of another warehouse or date', () => {
    const old = { ...stockLine, ItemId: 12, stockKey: '9|2026-12-05' };
    const missing = { ...old, ItemId: 13 };
    const fresh = { ...stockItem, ItemId: 12, CurrentStock: 8, PendingQty: 0 };
    const [same, changed, gone] = withStock([stockLine, old, missing], KEY, [fresh]);
    expect(same).toBe(stockLine);
    expect(changed).toMatchObject({ CurrentStock: 8, PendingQty: 0, stockKey: KEY, Qty: 2 });
    expect(gone).toMatchObject({ CurrentStock: 0, stockKey: KEY });
  });

  it('is unknown until the server answers', () => {
    const [line] = withStock([stockLine], '3|2026-12-05');
    expect(line?.stockKey).toBeUndefined();
  });
});

describe('lineProblem', () => {
  const problem = (kind: 'itemDispose' | 'stockAdjustment', changes: object) =>
    lineProblem(kind, { ...stockLine, ...changes });

  it('checks a dispose against the available stock', () => {
    expect(problem('itemDispose', { Qty: 3 })).toBeNull();
    expect(problem('itemDispose', { Qty: null })).toEqual({ key: 'noQty' });
    expect(problem('itemDispose', { Qty: 0 })).toEqual({ key: 'noQty' });
    expect(problem('itemDispose', { stockKey: undefined })).toEqual({ key: 'stockUnknown' });
    expect(problem('itemDispose', { PendingQty: 5 })).toEqual({ key: 'noStock' });
    expect(problem('itemDispose', { Qty: 4 })).toEqual({ key: 'overStock', max: 3 });
  });

  it('accepts any count from 0 for an adjustment', () => {
    expect(problem('stockAdjustment', { Qty: 0 })).toBeNull();
    expect(problem('stockAdjustment', { Qty: 900 })).toBeNull();
    expect(problem('stockAdjustment', { Qty: null })).toEqual({ key: 'noCount' });
    expect(problem('stockAdjustment', { Qty: -1 })).toEqual({ key: 'noCount' });
  });

  it('checks the decimals of both', () => {
    expect(problem('stockAdjustment', { Qty: 1.5 })).toEqual({ key: 'wholeQty' });
    expect(problem('itemDispose', { Qty: 1.5, IsNoDecimalQty: false })).toBeNull();
    expect(problem('itemDispose', { Qty: 0.00001 })).toEqual({ key: 'decimals' });
  });
});

describe('amounts', () => {
  it('of a dispose are what goes out', () => {
    expect(lineAmounts('itemDispose', stockLine)).toEqual({
      qty: 2,
      result: 3,
      cost: 201,
      sales: 300,
    });
    const lines = [stockLine, { ...stockLine, Qty: 0.5 }, { ...stockLine, Qty: null }];
    expect(sumLines('itemDispose', lines)).toEqual({
      items: 3,
      qty: 2.5,
      cost: 251.25,
      sales: 375,
    });
  });

  it('of an adjustment are the difference with the system stock', () => {
    const more = { ...stockLine, Qty: 7 };
    const notCounted = { ...stockLine, Qty: null };
    expect(lineAmounts('stockAdjustment', stockLine)).toEqual({
      qty: -3,
      result: -3,
      cost: -301.5,
      sales: -450,
    });
    expect(sumLines('stockAdjustment', [stockLine, more, notCounted])).toEqual({
      items: 3,
      systemStock: 15,
      physicalStock: 9,
      qty: -1,
      cost: -100.5,
      sales: -150,
    });
  });

  it('tell when a count changes nothing', () => {
    expect(isNothingChanged([{ ...stockLine, Qty: 5 }])).toBe(true);
    expect(isNothingChanged([{ ...stockLine, Qty: 5 }, stockLine])).toBe(false);
  });
});
