import { expect, it } from 'vitest';
import { profitLoss } from './reports/profit-loss';
import { toBillLines, toProfitLines } from './statement';

const footer = { ItemDiscount: 60, OtherDiscount: 20, NetSale: 800, VATAmount: 120, Cogs: 500 };
const row = (values: object) => ({ FooterJson: JSON.stringify([{ ...footer, ...values }]) });
const amounts = (values: object, isVatDeducted: boolean) =>
  toProfitLines(row(values), isVatDeducted).map(({ key, amount }) => [key, amount]);

it('goes from the gross sale to the net profit', () => {
  expect(amounts({}, true)).toEqual([
    ['gross', 1000],
    ['itemDiscount', -60],
    ['specialDiscount', -20],
    ['discounted', 920],
    ['vat', -120],
    ['sale', 800],
    ['cost', -500],
    ['profit', 300],
  ]);
  expect(toProfitLines(row({}), true).at(-1)).toMatchObject({ kind: 'total', share: 30 });
});

it('can leave the VAT in, and prefers the gross sale of the server', () => {
  expect(amounts({ GrossSale: 1100 }, false)).toEqual([
    ['gross', 1100],
    ['itemDiscount', -60],
    ['specialDiscount', -20],
    ['sale', 1020],
    ['cost', -500],
    ['profit', 520],
  ]);
});

it('has nothing to say without the totals of the server', () => {
  expect(toProfitLines(undefined, true)).toEqual([]);
  expect(toProfitLines({ FooterJson: null }, true)).toEqual([]);
});

it('works out the profit of every row', () => {
  const sold = { DepartmentId: 3, DepartmentName: 'Grocery', CostAmt: 80, NetSaleAmt: 100 };
  expect(profitLoss.toRow!(sold, { view: 'department' })).toMatchObject({
    DimId: 3,
    DimName: 'Grocery',
    ProfitAmt: 20,
    CostGP: 25,
    SaleGP: 20,
  });
  const unnamed = { CategoryId: 0, Category: '0' };
  expect(profitLoss.toRow!(unnamed, { view: 'minorCategory' }).DimCatName).toBeUndefined();
});

it('goes from the gross sale to the total of the bills', () => {
  const bills = { GrossSale: 1000, OtherDiscount: 40, NetSale: 900, Fractional: 0.5 };
  const lines = toBillLines(row({ ...bills, GrandTotal: 1020.5 }));
  expect(lines.map(({ amount }) => amount)).toEqual([1000, -60, -40, 900, 120, 0.5, 1020.5]);
  expect(toBillLines(undefined)).toEqual([]);
});
