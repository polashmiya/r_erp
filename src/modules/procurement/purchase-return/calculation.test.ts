import { describe, expect, it } from 'vitest';
import {
  firstProblem,
  grnAmounts,
  grnLineProblem,
  isCostHigh,
  itemAmounts,
  itemLineProblem,
  maxReturnQty,
  mergeLines,
  returnAll,
  sumAmounts,
  withQty,
} from './calculation';
import { grnLine, itemLine } from './fixtures';

const line = { ...grnLine, Qty: 2 };
const otherGrn = { ...grnLine, PurchaseReceiveId: 8, GrnCode: 'GRN-ZZT-8' };

describe('grnAmounts', () => {
  it('takes the share of the received line', () => {
    expect(grnAmounts(line)).toEqual({
      qty: 2,
      freeQty: 0,
      gross: 200,
      discount: 10,
      vat: 19,
      other: 4,
      net: 213,
    });
  });

  it('keeps VAT that is inside the cost out of the net amount', () => {
    expect(grnAmounts({ ...line, GrnVatMode: 1 }).net).toBe(194);
  });

  it('gives free goods no cost', () => {
    const free = { ...line, IsFree: true, GrnLineDiscount: 0, GrnLineVat: 0, GrnLineOtherCost: 0 };
    expect(grnAmounts(free)).toMatchObject({ qty: 0, freeQty: 2, gross: 0, net: 0 });
  });
});

describe('itemAmounts', () => {
  it('follows the VAT mode', () => {
    expect(itemAmounts(itemLine, 0)).toMatchObject({ gross: 230, vat: 0, net: 230 });
    expect(itemAmounts(itemLine, 1)).toMatchObject({ gross: 230, vat: 30, net: 230 });
    expect(itemAmounts(itemLine, 2)).toMatchObject({ gross: 230, vat: 34.5, net: 264.5 });
  });

  it('adds up to the totals', () => {
    const total = sumAmounts([itemAmounts(itemLine, 2), grnAmounts(line)]);
    expect(total).toMatchObject({ qty: 4, gross: 430, vat: 53.5, net: 477.5 });
  });
});

describe('maxReturnQty', () => {
  it('is the lowest of returnable qty and stock', () => {
    expect(maxReturnQty(line, [line])).toBe(8);
    expect(maxReturnQty({ ...line, CurrentStock: 5, PendingReturnQty: 2 }, [])).toBe(3);
    expect(maxReturnQty({ ...line, CurrentStock: -1 }, [])).toBe(0);
  });

  it('shares the stock with the same item of other GRNs', () => {
    expect(maxReturnQty(otherGrn, [line])).toBe(7);
  });
});

describe('grnLineProblem', () => {
  it('names what is wrong', () => {
    expect(grnLineProblem(grnLine, 0, 2)).toBeNull();
    expect(grnLineProblem(line, 8, 2, '2026-12-01')).toBeNull();
    expect(grnLineProblem(line, 8, 1)).toEqual({ key: 'otherVat' });
    expect(grnLineProblem({ ...line, Qty: 9 }, 8, 2)).toEqual({ key: 'returnable', max: 8 });
    expect(grnLineProblem({ ...line, Qty: 4 }, 3, 2)).toEqual({ key: 'stock', max: 3 });
    expect(grnLineProblem(line, 8, 2, '2026-11-30')).toEqual({ key: 'beforeGrn' });
  });
});

describe('itemLineProblem', () => {
  it('names what is wrong', () => {
    expect(itemLineProblem(itemLine, 2)).toBeNull();
    expect(itemLineProblem({ ...itemLine, Qty: null }, 2)).toEqual({ key: 'qty' });
    expect(itemLineProblem({ ...itemLine, Qty: 1.5 }, 2)).toEqual({ key: 'wholeQty' });
    expect(itemLineProblem({ ...itemLine, Qty: 5 }, 2)).toEqual({ key: 'stock', max: 4 });
    expect(itemLineProblem({ ...itemLine, CostPrice: 0 }, 2)).toEqual({ key: 'cost' });
    expect(itemLineProblem({ ...itemLine, VatPercent: 101 }, 2)).toEqual({ key: 'vat' });
    expect(itemLineProblem({ ...itemLine, VatPercent: 101 }, 0)).toBeNull();
  });

  it('is reported with the name of the first wrong item', () => {
    const lines = [itemLine, { ...itemLine, ItemName: 'ZZT sponge', Qty: 0 }];
    expect(firstProblem(lines, (item) => itemLineProblem(item, 0))).toEqual({
      key: 'qty',
      item: 'ZZT sponge',
    });
  });

  it('warns about a cost far above the last cost', () => {
    expect(isCostHigh(itemLine)).toBe(true);
    expect(isCostHigh({ ...itemLine, CostPrice: 110 })).toBe(false);
    expect(isCostHigh({ ...itemLine, LastCost: 0 })).toBe(false);
  });
});

describe('chosen and found lines', () => {
  it('keeps chosen lines on top and shows their qty in the found ones', () => {
    const fresh = { ...grnLine, CurrentStock: 3 };
    expect(mergeLines([line], [otherGrn, fresh])).toEqual([otherGrn, { ...fresh, Qty: 2 }]);
    expect(mergeLines([line], [otherGrn])).toEqual([line, otherGrn]);
  });

  it('adds a line once and changes its qty after that', () => {
    const chosen = withQty([], grnLine, 2);
    expect(chosen).toEqual([line]);
    expect(withQty(chosen, grnLine, 3)).toEqual([{ ...grnLine, Qty: 3 }]);
  });

  it('returns all that stock and VAT mode allow', () => {
    const otherVat = { ...grnLine, PurchaseReceiveId: 9, GrnVatMode: 1 as const };
    const all = returnAll([line, otherGrn, otherVat]);
    expect(all.map((item) => [item.PurchaseReceiveId, item.Qty])).toEqual([
      [7, 8],
      [8, 1],
    ]);
  });
});
