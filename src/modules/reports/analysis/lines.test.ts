import { expect, it } from 'vitest';
import { columnsOf, filledColumns, sumRows, totalOf } from './columns';
import { details, itemsBySupplier, months, receives } from './fixtures';
import { toLines } from './lines';
import { itemDisposal } from './reports/item-disposal';
import { purchaseReceived as report } from './reports/purchase-received';

const linesOf = (
  values: Parameters<typeof toLines>[1] & Parameters<typeof columnsOf>[1],
  rows = itemsBySupplier,
  before = 0,
) => toLines(report, values, columnsOf(report, values), rows, 'Subtotal', before);

it('puts the rows of a group together with their subtotal and goes on counting', () => {
  const lines = linesOf({ view: 'item', mode: 'summary', group: 'supplier' }, itemsBySupplier, 50);
  expect(
    lines.map((line) => (line.kind === 'row' ? `${line.serial} ${line.row.DimName}` : line.label)),
  ).toEqual(['Oil House', '51 Oil', 'Subtotal', 'Rice Mill', '52 Rice', '53 Bran', 'Subtotal']);
  expect(lines.at(-1)).toMatchObject({
    sums: { ReceiveQty: 6, NetPayable: 100, SalesAmount: 200 },
  });
});

it('groups the details by the whole path of the item classes', () => {
  const lines = linesOf({ view: 'document', mode: 'details', group: 'category' }, details);
  expect(lines.filter((line) => line.kind === 'group').map((line) => line.label)).toEqual([
    'Grocery › Oil',
    'Grocery › Rice',
  ]);
});

it('groups the months in their own order, or by the name of the view', () => {
  const headings = (group: 'month' | 'category') =>
    toLines(itemDisposal, { mode: 'months', group }, [], months, 'Subtotal')
      .filter((line) => line.kind === 'group')
      .map((line) => line.label);
  expect(headings('month')).toEqual(['Feb 2026', 'Nov 2026']);
  expect(headings('category')).toEqual(['Oil', 'Rice']);
});

it('leaves out the column that the months are grouped by', () => {
  const fieldsOf = (group?: 'month' | 'category') =>
    columnsOf(itemDisposal, { view: 'category', mode: 'months', group })
      .slice(0, 2)
      .map((column) => column.field);
  expect(fieldsOf()).toEqual(['MonthKey', 'GroupName']);
  expect(fieldsOf('month')).toEqual(['GroupName', 'DisposeQty']);
  expect(fieldsOf('category')).toEqual(['MonthKey', 'DisposeQty']);
});

it('keeps the order of the server without a group', () => {
  const lines = linesOf({ view: 'document', mode: 'summary' }, receives);
  expect(lines.map((line) => line.kind === 'row' && line.row.DimName)).toEqual(['GRN-1', 'GRN-2']);
});

it('works the profit shares of a total out of its sums', () => {
  const columns = columnsOf(report, { view: 'item', mode: 'summary' });
  const sums = sumRows(columns, itemsBySupplier);
  const shareOf = (field: string, of = sums) =>
    totalOf(
      columns.find((column) => column.field === field)!,
      of,
    );
  expect(shareOf('CostGP')).toBeCloseTo(60);
  expect(shareOf('SaleGP')).toBeCloseTo(37.5);
  expect(shareOf('CostGP', sumRows(columns, []))).toBe(0);
  expect(shareOf('DimName')).toBeUndefined();
});

it('shows the classes above an item only when the server sends them', () => {
  const columns = columnsOf(report, { view: 'category', mode: 'summary' });
  const namesOf = (rows: Parameters<typeof filledColumns>[1]) =>
    filledColumns(columns, rows)
      .slice(0, 2)
      .map((column) => column.field);
  expect(namesOf(itemsBySupplier)).toEqual(['DimName', 'TotalGRN']);
  expect(namesOf([{ DimDeptName: 'Grocery', DimName: 'Rice' }])).toEqual([
    'DimDeptName',
    'DimName',
  ]);
});
