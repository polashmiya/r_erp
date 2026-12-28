import { describe, expect, it } from 'vitest';
import {
  applyToLines,
  calculateLine,
  lineProblem,
  receiveProblem,
  sumLines,
  withDefaultVat,
} from './calculation';
import { receiveLine as line } from './fixtures';

describe('calculateLine', () => {
  it('leaves VAT out when there is no VAT', () => {
    expect(calculateLine(line, 0)).toMatchObject({
      gross: 1000,
      discount: 100,
      total: 900,
      vat: 0,
      other: 50,
      net: 950,
    });
  });

  it('takes included VAT out of the amount and does not add it', () => {
    const amounts = calculateLine(line, 1);
    expect(amounts.vat).toBe(117.3913);
    expect(amounts.net).toBe(950);
    expect(amounts.marginOnSale).toBeCloseTo(47.826, 3);
  });

  it('adds VAT on top of the amount', () => {
    const amounts = calculateLine(line, 2);
    expect(amounts.vat).toBe(135);
    expect(amounts.net).toBe(1085);
    expect(amounts.marginOnSale).toBe(40);
    expect(amounts.marginOnCost).toBeCloseTo(66.667, 3);
  });

  it('uses amounts as they are and other cost as a percent', () => {
    const amounts = calculateLine(
      {
        ...line,
        DiscountType: 'Amount',
        DiscountValue: 200,
        VatType: 'Amount',
        VatValue: 40,
        OtherCostType: 'Percent',
        OtherCostValue: 5,
      },
      2,
    );
    expect(amounts).toMatchObject({ discount: 200, total: 800, vat: 40, other: 40, net: 880 });
  });
});

it('sums the lines and their free items', () => {
  const free = { ItemId: 12, ItemName: 'ZZT', ItemCode: null, UomName: null, Qty: 2 };
  expect(sumLines([line, { ...line, ItemId: 13, FreeItems: [free] }], 2)).toEqual({
    qty: 20,
    freeQty: 2,
    gross: 2000,
    discount: 200,
    total: 1800,
    vat: 270,
    other: 100,
    net: 2170,
  });
});

describe('lineProblem', () => {
  it.each([
    [{}, null],
    [{ Qty: 0 }, 'qty'],
    [{ Qty: null }, 'qty'],
    [{ Qty: 1.5 }, 'wholeQty'],
    [{ Qty: 1.5, WholeQty: false }, null],
    [{ DiscountValue: 101 }, 'discountPercent'],
    [{ DiscountType: 'Amount', DiscountValue: 1000.5 }, 'discountAmount'],
    [{ VatValue: 101 }, 'vatPercent'],
    [{ VatType: 'Amount', VatValue: 901 }, 'vatAmount'],
    [
      { FreeItems: [{ ItemId: 1, ItemName: '', ItemCode: null, UomName: null, Qty: 0 }] },
      'freeQty',
    ],
  ] as const)('%o gives %s', (patch, problem) => {
    expect(lineProblem({ ...line, ...patch } as typeof line, 2)).toBe(problem);
  });

  it('ignores VAT when there is no VAT', () => {
    expect(lineProblem({ ...line, VatValue: 101 }, 0)).toBeNull();
  });
});

it('needs a cost and a net amount to receive', () => {
  expect(receiveProblem([line], 0)).toBeNull();
  expect(receiveProblem([line, { ...line, CostPrice: 0 }], 0)).toMatchObject({ key: 'cost' });
  const free = { ...line, DiscountValue: 100, OtherCostValue: 0 };
  expect(receiveProblem([free], 0)).toEqual({ key: 'net' });
});

describe('applyToLines', () => {
  const lines = [line, { ...line, ItemId: 12, Qty: 30 }, { ...line, ItemId: 13 }];

  it('sets a percent on the chosen lines only', () => {
    const next = applyToLines(lines, [11, 12], { field: 'Discount', mode: 'percent', value: 5 });
    expect(next.map((item) => item.DiscountValue)).toEqual([5, 5, 10]);
  });

  it('splits an amount by qty', () => {
    const next = applyToLines(lines, [11, 12], { field: 'OtherCost', mode: 'split', value: 100 });
    expect(next.map((item) => item.OtherCostValue)).toEqual([25, 75, 50]);
    expect(next[0]!.OtherCostType).toBe('Amount');
  });
});

it('fills the default VAT only where there is none', () => {
  const next = withDefaultVat([
    { ...line, VatValue: 0 },
    { ...line, VatValue: 7.5 },
    { ...line, VatValue: 0, DefaultVat: 0 },
  ]);
  expect(next.map((item) => item.VatValue)).toEqual([15, 7.5, 0]);
});
