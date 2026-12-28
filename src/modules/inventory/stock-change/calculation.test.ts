import { describe, expect, it } from 'vitest';
import { availableOf, codeOf, lineAmounts, lineProblem, sumLines, withStock } from './calculation';
import { stockItem, stockLine } from './fixtures';

const KEY = '2|2026-12-05';

describe('stock of a line', () => {
  it('leaves out what other records already hold', () => {
    expect(availableOf(stockItem)).toBe(3);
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
  it('accepts a qty within the available stock', () => {
    expect(lineProblem({ ...stockLine, Qty: 3 })).toBeNull();
  });

  it('tells what is wrong', () => {
    expect(lineProblem({ ...stockLine, Qty: null })).toEqual({ key: 'noQty' });
    expect(lineProblem({ ...stockLine, Qty: 0.00001 })).toEqual({ key: 'noQty' });
    expect(lineProblem({ ...stockLine, stockKey: undefined })).toEqual({ key: 'stockUnknown' });
    expect(lineProblem({ ...stockLine, PendingQty: 5 })).toEqual({ key: 'noStock' });
    expect(lineProblem({ ...stockLine, Qty: 4 })).toEqual({ key: 'overStock', max: 3 });
  });
});

describe('amounts', () => {
  it('are worked out for each line and for all lines', () => {
    expect(lineAmounts(stockLine)).toEqual({ qty: 2, after: 3, cost: 201, sales: 300 });
    expect(sumLines([stockLine, { ...stockLine, Qty: 0.5 }, { ...stockLine, Qty: null }])).toEqual({
      items: 3,
      qty: 2.5,
      cost: 251.25,
      sales: 375,
    });
  });
});
