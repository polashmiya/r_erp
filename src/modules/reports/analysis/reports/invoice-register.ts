import { formatDateTime } from '@/shared/utils';
import { billItems, billPayments, billSums } from '../bill';
import { dateTime, main, money, price, quantity, text } from '../columns';
import { ANALYSIS_API } from '../constants';
import type { AnalysisReport } from '../types';

const amounts = [
  quantity('Quantity'),
  money('GrossSale', 'analysis.Gross'),
  money('ItemDiscount'),
  money('SpecialDiscount'),
  money('NetSales', 'analysis.Net'),
  money('VATAmount', 'analysis.VatAmt'),
  main(money('NetPayable')),
];

export const invoiceRegister: AnalysisReport = {
  key: 'register',
  fileName: 'InvoiceRegister',
  url: ANALYSIS_API.invoiceRegister,
  documents: {
    url: ANALYSIS_API.invoiceNumbers,
    param: 'invoiceIds',
    field: 'Bill',
    within: ['customerIds'],
  },
  filters: ['customerIds', 'documentIds'],
  views: { document: 0 },
  groups: {},
  groupsOf: (_view, mode) => (mode === 'details' ? ['document'] : []),
  measures: [],
  toRow: (row) =>
    row.RowAsJson
      ? {
          ...row,
          DimId: row.SalesTransactionId,
          DimName: row.InvoiceNo,
          PaidWith: billPayments(row)
            .map(({ PaymentMethodName }) => PaymentMethodName)
            .join(', '),
          ...billSums(billItems(row)),
        }
      : row,
  itemsOf: (row) =>
    billItems(row).map((item) => ({
      ...item,
      ItemDiscount: item.ItemDiscountAmount,
      SpecialDiscount: item.OtherDiscountAmount,
      InvoiceNo: row.InvoiceNo,
      OrderDate: row.OrderDate,
      Bill: [row.InvoiceNo, formatDateTime(row.OrderDate), row.Name, row.Mobile]
        .filter(Boolean)
        .join(' · '),
    })),
  documentColumns: [
    dateTime('OrderDate', 'analysis.TransactionDate'),
    text('Name', 'analysis.CustomerName'),
    text('Mobile', 'analysis.CustomerMobile'),
    text('Outlet', 'analysis.BranchName'),
    text('Counter', 'analysis.CounterName'),
    text('SalesPerson', 'analysis.SalesPersonName'),
    text('SalesType', 'analysis.ReceiptType'),
    text('PaidWith'),
  ],
  amountColumns: amounts,
  detailColumns: [
    text('InvoiceNo'),
    dateTime('OrderDate', 'analysis.TransactionDate'),
    text('BarCode', 'analysis.Barcode'),
    text('ItemName'),
    price('SalePrice'),
    ...amounts,
  ],
};
