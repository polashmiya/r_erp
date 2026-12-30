import { paths } from '@/config/paths';
import { date, money, price, quantity, text } from '../columns';
import { ANALYSIS_API, PURCHASE_RETURNED_LOCATION } from '../constants';
import type { AnalysisColumn, AnalysisReport } from '../types';
import { purchaseViews } from './purchase';

const amountColumns: AnalysisColumn[] = [
  quantity('ReturnQty'),
  money('TotalCost'),
  money('DiscountAmt'),
  money('VatAmt'),
  { ...money('NetReturn'), isMain: true },
  money('SalesAmt'),
];

export const purchaseReturned: AnalysisReport = {
  ...purchaseViews,
  key: 'returned',
  location: PURCHASE_RETURNED_LOCATION,
  fileName: 'PurchaseReturn',
  url: ANALYSIS_API.returned,
  documents: {
    url: ANALYSIS_API.returns,
    param: 'returnIds',
    field: 'ReturnNo',
    viewPath: paths.purchaseReturnView,
  },
  measures: [
    { id: 1, label: 'analysis.ReturnQty' },
    { id: 2, label: 'analysis.NetReturn' },
    { id: 3, label: 'analysis.TotalCost' },
    { id: 4, label: 'analysis.SalesAmt' },
  ],
  documentColumns: [date('ReturnDate'), text('ReturnType'), text('Supplier'), text('User')],
  countColumn: quantity('TotalReturns'),
  amountColumns,
  detailColumns: [
    text('ReturnNo'),
    date('ReturnDate'),
    text('ReturnType'),
    text('GRNNo'),
    text('ItemName'),
    text('ItemCode'),
    text('Barcode'),
    text('Warehouse'),
    text('Department'),
    text('Category'),
    text('SubCategory'),
    text('MinorCategory'),
    text('Supplier'),
    text('User'),
    price('UnitCost'),
    price('UnitSale'),
    ...amountColumns,
  ],
};
