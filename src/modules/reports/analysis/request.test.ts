import { expect, it } from 'vitest';
import { toInvoices } from './invoices';
import { customerReports } from './reports/customers';
import { discountReports } from './reports/discounts';
import { itemDisposal } from './reports/item-disposal';
import { itemLedger } from './reports/item-ledger';
import { payments } from './reports/payments';
import { purchaseReceived as report } from './reports/purchase-received';
import { salesAnalysis } from './reports/sales-analysis';
import { stockAdjustment } from './reports/stock-adjustment';
import { supplierAnalysis } from './reports/supplier-analysis';
import { filtersOf } from './columns';
import {
  drillValues,
  endingOn,
  fittingValues,
  idsOfRow,
  newAnalysisValues,
  spanOf,
  toAnalysisRequest,
  usedValues,
} from './request';
import type { AnalysisRow, AnalysisValues, Dimension } from './types';

const values: AnalysisValues = {
  period: ['2026-09-01', '2026-09-30'],
  view: 'category',
  mode: 'summary',
  group: 'supplier',
  measure: 4,
  min: 100,
  branchIds: [1, 3],
  categoryIds: [7],
  supplierIds: [5],
};
const paging = { page: 2, pageSize: 50 };

it('sends the filters of the chosen view and leaves out the others', () => {
  const request = toAnalysisRequest(report, usedValues(report, values), paging);
  expect(request).toMatchObject({
    branchIds: '1,3',
    categoryIds: '7',
    supplierIds: '',
    grnIds: '',
    viewByTypeId: 4,
    groupByTypeId: 1,
    filterByTypeId: 4,
    filterByMinValue: 100,
    filterByMaxValue: 1_000_000_000_000,
    fromDate: '2026-09-01',
    toDate: '2026-09-30',
    isDetails: false,
    pageNumber: 2,
    pageSize: 50,
  });
});

it('keeps only the group and the limit that fit the view', () => {
  expect(fittingValues(report, values)).toEqual({
    view: 'category',
    group: 'supplier',
    measure: 4,
  });
  expect(fittingValues(report, { ...values, group: 'item' }).group).toBeUndefined();
  const byDispose = { ...values, view: 'document' as const, measure: 3 };
  expect(fittingValues(itemDisposal, byDispose).measure).toBeUndefined();
});

it('sends no range without a limit', () => {
  const used = usedValues(report, { ...values, group: undefined, measure: undefined });
  expect(toAnalysisRequest(report, used, paging)).toMatchObject({
    groupByTypeId: 0,
    filterByTypeId: 0,
    filterByMinValue: -1_000_000_000_000,
  });
});

it('opens one row with the same place and period, without group and limit', () => {
  const used = usedValues(report, values);
  expect(drillValues(used, idsOfRow(report, used, { DimId: 9 }), 'summary')).toEqual({
    period: values.period,
    view: 'document',
    mode: 'summary',
    branchIds: [1, 3],
    categoryIds: [9],
  });
  expect(drillValues(used, {}, 'details')).toMatchObject({ view: 'category', mode: 'details' });
});

it('asks for whole months with the place only', () => {
  const byMonth = { ...values, mode: 'months' as const, group: undefined };
  const { view, group } = fittingValues(itemDisposal, { ...byMonth, view: 'item' });
  expect({ view, group }).toEqual({ view: 'category', group: 'month' });
  expect(toAnalysisRequest(itemDisposal, usedValues(itemDisposal, byMonth), paging)).toEqual({
    branchIds: '1,3',
    warehouseIds: '',
    summaryTypeId: 2,
    fromDate: '2026-09-01',
    toDate: '2026-09-30',
  });
});

it('asks for the stock movement of one adjustment and nothing else', () => {
  const chosen = { ...values, mode: 'movement' as const, documentIds: [8, 9] };
  const fitting = { ...chosen, ...fittingValues(stockAdjustment, chosen) };
  expect(fitting).toMatchObject({ documentIds: [8], group: undefined, measure: undefined });
  expect(toAnalysisRequest(stockAdjustment, usedValues(stockAdjustment, fitting), paging)).toEqual({
    adjustmentId: 8,
    fromDate: '2026-09-01',
    toDate: '2026-09-30',
  });
  expect(endingOn('2026-08-22T00:00:00')).toEqual(['2026-07-24', '2026-08-22']);
});

it('opens a sales row with every id it has, and keeps the view', () => {
  const used = usedValues(salesAnalysis, { ...values, supplierIds: [5, 6] });
  const row = { SupplierId: 6, DepartmentId: 1, CategoryId: 7, SubCategoryId: 0 };
  const drill = drillValues(used, idsOfRow(salesAnalysis, used, row), 'details');
  expect(toAnalysisRequest(salesAnalysis, drill, paging)).toMatchObject({
    supplierIds: '6',
    departmentIds: '1',
    categoryIds: '7',
    subCategoryIds: '',
    basedOnTypeId: 2,
    groupByTypeId: 0,
    isDetails: true,
  });
});

it('sends 0 for every place and one supplier only for the items', () => {
  const chosen = { ...newAnalysisValues(supplierAnalysis), supplierIds: [5, 6] };
  const byItem = { ...chosen, mode: 'details' as const };
  const used = usedValues(supplierAnalysis, {
    ...byItem,
    ...fittingValues(supplierAnalysis, byItem),
  });
  expect(toAnalysisRequest(supplierAnalysis, chosen, paging)).toMatchObject({
    branchIds: '0',
    warehouseIds: '0',
    supplierIds: '5,6',
  });
  expect(toAnalysisRequest(supplierAnalysis, used, paging)).toMatchObject({
    supplierIds: '5',
    isDetails: true,
  });
});

it('asks for the kind of discount report, and for unsold items only in the details', () => {
  const [discounts, sales, special] = discountReports;
  const asked = { ...newAnalysisValues(sales!), documentIds: [4], withUnsold: true };
  const ask = (report = sales!, mode: 'summary' | 'details' = 'summary') =>
    toAnalysisRequest(report, usedValues(report, { ...asked, mode }), paging);
  expect(ask()).toMatchObject({ reportTypeId: 2, discountIds: '4', includeNonSalesItems: false });
  expect(ask(sales, 'details')).toMatchObject({ includeNonSalesItems: true, customerIds: '' });
  expect(ask(discounts)).toMatchObject({ reportTypeId: 1, asOnDate: asked.period[1] });
  expect(ask(special)).not.toHaveProperty('reportTypeId');
});

it('covers the days of the chosen discounts, up to today', () => {
  expect(spanOf('2026-02-03T07:00:00', '2026-02-20T23:59:00')).toEqual([
    '2026-02-03',
    '2026-02-20',
  ]);
  expect(spanOf('2026-01-05', '2026-02-10', ['2026-02-03', '2026-02-20'])).toEqual([
    '2026-01-05',
    '2026-02-20',
  ]);
  const today = newAnalysisValues(itemDisposal).period[0];
  expect(spanOf('2026-01-05', '2999-01-01')).toEqual(['2026-01-05', today]);
});

it('adds the lines of a bill together', () => {
  const special = discountReports.find(({ invoices }) => invoices)!;
  const line = { InvoiceNo: 'B-1', CustomerName: 'Asma', Quantity: 1, NetSales: 90 };
  const bills = toInvoices(special.invoices!, [line, { ...line, InvoiceNo: 'B-2' }, line]);
  expect(bills).toHaveLength(2);
  expect(bills[0]).toMatchObject({
    InvoiceNo: 'B-1',
    CustomerName: 'Asma',
    Quantity: 2,
    NetSales: 180,
  });
});

it('asks for the best customers, or those who last bought in some days', () => {
  const [customers] = customerReports;
  const ask = (limit: Partial<AnalysisValues>) => {
    const chosen = { ...newAnalysisValues(customers!), customerGroupIds: [18], ...limit };
    return toAnalysisRequest(customers!, usedValues(customers!, chosen), paging);
  };
  expect(ask({ measure: 1, topBy: 4, topCount: 5 })).toMatchObject({
    customerGroupIds: '18',
    filterByTypeId: 1,
    topCustomerCriteriaId: 4,
    topCustomerCount: 5,
  });
  expect(ask({ measure: 12, limitPeriod: ['2026-09-10', '2026-09-12'] })).toMatchObject({
    filterByMinDate: '2026-09-10',
    filterByMaxDate: '2026-09-12',
  });
  expect(ask({ topBy: 4, topCount: 5 })).not.toHaveProperty('topCustomerCount');
});

it('compares two periods that follow each other, also behind a name', () => {
  const lost = customerReports.find(({ hasComparison }) => hasComparison)!;
  const chosen = newAnalysisValues(lost);
  expect(endingOn(chosen.period[1])).toEqual(chosen.period);
  expect(chosen.comparePeriod![0] > chosen.period[1]).toBe(true);
  const drill = drillValues(usedValues(lost, chosen), { customerIds: [7] }, 'details');
  expect(toAnalysisRequest(lost, drill, paging)).toMatchObject({
    viewByTypeId: 3,
    customerIds: '7',
    toDate: chosen.period[1],
    compareFromDate: chosen.comparePeriod![0],
    compareToDate: chosen.comparePeriod![1],
  });
});

it('works out the average cost of an item from its cost and quantity', () => {
  const items = customerReports.find(({ key }) => key === 'customerItems')!;
  const row = { Quantity: 4, AvgCostAmount: 100, AvgCostRate: 900 };
  expect(items.toRow!(row, { view: 'item' })).toMatchObject({ AvgCostRate: 25 });
  expect(items.toRow!({ ...row, Quantity: 0 }, { view: 'item' })).toMatchObject({
    AvgCostRate: 900,
  });
});

it('asks for the ledger of one item, with its kinds of transaction', () => {
  const chosen = { ...newAnalysisValues(itemLedger), itemIds: [7, 8], transactionTypeIds: [1, 3] };
  const byLine = { ...chosen, mode: 'details' as const };
  const used = usedValues(itemLedger, { ...byLine, ...fittingValues(itemLedger, byLine) });
  expect(toAnalysisRequest(itemLedger, used, paging)).toMatchObject({
    itemId: 7,
    transactionTypeIds: '1,3',
  });
  expect(filtersOf(itemLedger, chosen)).not.toContain('transactionTypeIds');
  expect(toAnalysisRequest(itemLedger, usedValues(itemLedger, chosen), paging)).toMatchObject({
    itemIds: '7,8',
    transactionTypeIds: '',
  });
});

it('reads what the ledger says about the item, and leaves its dashes empty', () => {
  const HeaderJson = JSON.stringify({ ItemName: 'Miniket rice', SalesPrice: 80 });
  const row = { RefNo: '-', BalanceQty: -4, HeaderJson };
  expect(itemLedger.toRow!(row, { view: 'item' })).toEqual({
    ItemName: 'Miniket rice',
    SalesPrice: 80,
    BalanceQty: -4,
    DimId: undefined,
    DimName: 'Miniket rice',
  });
});

it('asks for the payments by day in the summary, and never groups the bills', () => {
  const chosen = { ...newAnalysisValues(payments), group: 'day' as const, counterIds: [4] };
  expect(toAnalysisRequest(payments, usedValues(payments, chosen), paging)).toMatchObject({
    groupBy: 'DAY',
    counterIds: '4',
    paymentMethodIds: '',
  });
  const bills = { ...chosen, mode: 'details' as const };
  const used = usedValues(payments, { ...bills, ...fittingValues(payments, bills) });
  expect(toAnalysisRequest(payments, used, paging)).toMatchObject({ groupBy: 'NONE' });
});

it('names the groups of payments, months in their order', () => {
  const rowOf = (row: AnalysisRow, group: Dimension) =>
    payments.toRow!(row, { view: 'method', group });
  expect(rowOf({ MonthName: 'Sep 2026' }, 'month')).toMatchObject({ MonthKey: '2026-09' });
  expect(rowOf({ CounterName: 'POS-01  | User Name: Asma' }, 'counter')).toMatchObject({
    GrpName: 'POS-01 › Asma',
  });
});
