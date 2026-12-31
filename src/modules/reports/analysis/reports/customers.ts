import { date, main, money, price, quantity, stock, text } from '../columns';
import { ANALYSIS_API, CLASS_FILTERS, PLACE_FILTERS } from '../constants';
import type { AnalysisReport } from '../types';
import { classColumns, classNames } from './sales';

const filters = [...PLACE_FILTERS, 'customerGroupIds', 'customerIds'] as const;
const itemName = [text('ItemCode'), text('Barcode'), text('ItemName')];
const amounts = [
  money('GrossAmount', 'analysis.Gross'),
  money('ItemDiscount'),
  money('SpecialDiscount'),
  money('TotalDiscount'),
  money('VATAmount', 'analysis.VatAmt'),
  main(money('NetAmount', 'analysis.Net')),
];
const costs = [
  price('AvgCostRate', 'analysis.AvgCost'),
  money('AvgCostAmount', 'analysis.CostAmt'),
];
const points = [quantity('RedeemPoint'), quantity('EarnedPoint')];

const base: Pick<AnalysisReport, 'url' | 'groups' | 'groupsOf'> = {
  url: ANALYSIS_API.customerAnalysis,
  groups: {},
  groupsOf: () => [],
};

const customers: AnalysisReport = {
  ...base,
  key: 'customers',
  fileName: 'Customers',
  filters,
  rowIds: { customerIds: 'CustomerId' },
  toRow: (row) => ({ ...row, DimId: row.CustomerId, DimName: row.CustomerName }),
  views: { customer: 1 },
  measures: [
    {
      id: 1,
      label: 'analysis.topCustomers',
      topBy: [
        { id: 4, label: 'analysis.Net' },
        { id: 2, label: 'analysis.Gross' },
        { id: 1, label: 'analysis.Transactions' },
        { id: 3, label: 'analysis.TotalDiscount' },
        { id: 5, label: 'analysis.VatAmt' },
        { id: 6, label: 'analysis.EarnedPoint' },
        { id: 7, label: 'analysis.RedeemPoint' },
        { id: 8, label: 'analysis.CurrentBonusPoint' },
      ],
    },
    { id: 2, label: 'analysis.Transactions' },
    { id: 3, label: 'analysis.Gross' },
    { id: 4, label: 'analysis.ItemDiscount' },
    { id: 5, label: 'analysis.SpecialDiscount' },
    { id: 6, label: 'analysis.TotalDiscount' },
    { id: 7, label: 'analysis.VatAmt' },
    { id: 8, label: 'analysis.Net' },
    { id: 9, label: 'analysis.RedeemPoint' },
    { id: 10, label: 'analysis.EarnedPoint' },
    { id: 11, label: 'analysis.CurrentBonusPoint' },
    { id: 12, label: 'analysis.LastDateOfSales', isDate: true },
  ],
  amountColumns: [
    text('CustomerCode'),
    text('CustomerMobile'),
    quantity('TotalInvoice', 'analysis.Transactions'),
    ...amounts,
    ...points,
    quantity('CurrentBonusPoint'),
    date('LastDateOfSales'),
  ],
  detailColumns: [
    text('InvoiceNo'),
    date('TransactionDate'),
    text('CustomerCode'),
    text('CustomerMobile'),
    text('SalesPersonName'),
    text('CounterName'),
    ...amounts,
    ...points,
  ],
};

const lostCustomers: AnalysisReport = {
  ...customers,
  key: 'lostCustomers',
  fileName: 'LostCustomers',
  views: { customer: 3 },
  hasComparison: true,
};

const customerItems: AnalysisReport = {
  ...base,
  key: 'customerItems',
  fileName: 'CustomerItems',
  filters: [...filters, ...CLASS_FILTERS, 'itemIds'],
  rowIds: { itemIds: 'ItemId' },
  toRow: (row) => ({
    ...row,
    ...classNames(row),
    DimId: row.ItemId,
    DimName: row.ItemName,
    AvgCostRate: row.Quantity ? Number(row.AvgCostAmount) / Number(row.Quantity) : row.AvgCostRate,
  }),
  views: { item: 2 },
  measures: [],
  itemColumns: [text('ItemCode'), text('Barcode')],
  amountColumns: [
    stock('CustomerCount', 'analysis.UniqueCustomers'),
    stock('InvoiceCount', 'analysis.Transactions'),
    quantity('Quantity'),
    ...amounts,
    ...costs,
  ],
  detailColumns: [
    text('InvoiceNo'),
    text('CustomerCode'),
    text('CustomerName'),
    text('CustomerMobile'),
    ...itemName,
    ...classColumns,
    quantity('Quantity'),
    ...amounts,
    stock('EarnPoint', 'analysis.EarnedPoint'),
    ...costs,
  ],
};

export const customerReports = [customers, customerItems, lostCustomers];
