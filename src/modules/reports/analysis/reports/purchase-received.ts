import { paths } from '@/config/paths';
import { date, documentNo, money, price, profitShares, quantity, stock, text } from '../columns';
import { ANALYSIS_API, PURCHASE_RECEIVED_LOCATION } from '../constants';
import type { AnalysisReport, Dimension } from '../types';

const classes: Dimension[] = ['department', 'category', 'subCategory', 'minorCategory', 'item'];

const groupsOf: Partial<Record<Dimension, Dimension[]>> = {
  document: ['supplier', ...classes, 'user'],
  supplier: [...classes, 'user'],
  user: ['supplier', ...classes],
};

const shares = profitShares('NetPayable', 'SalesAmount');

export const purchaseReceived: AnalysisReport = {
  key: 'received',
  location: PURCHASE_RECEIVED_LOCATION,
  fileName: 'PurchaseReceived',
  url: ANALYSIS_API.received,
  documents: {
    url: ANALYSIS_API.receives,
    param: 'grnIds',
    field: 'GRNNo',
    viewPath: paths.purchaseReceiveView,
  },
  users: ANALYSIS_API.purchaseUsers,
  views: {
    document: 1,
    supplier: 2,
    department: 3,
    category: 4,
    subCategory: 5,
    minorCategory: 6,
    item: 7,
    user: 8,
  },
  groups: {
    supplier: 1,
    department: 2,
    category: 3,
    subCategory: 4,
    minorCategory: 5,
    item: 6,
    user: 7,
    document: 8,
  },
  groupsOf: (view) => groupsOf[view] ?? ['supplier', 'user', 'document'],
  measures: [
    { id: 1, label: 'analysis.CostGP' },
    { id: 2, label: 'analysis.SaleGP' },
    { id: 3, label: 'analysis.ReceiveQty' },
    { id: 4, label: 'analysis.NetPayable' },
  ],
  documentColumns: [date('GRNDate'), text('Supplier'), text('User')],
  countColumn: quantity('TotalGRN'),
  amountColumns: [
    quantity('ReceiveQty'),
    quantity('FreeQty'),
    money('GrossCost'),
    money('Discount'),
    money('VatAmt'),
    { ...money('NetPayable'), isMain: true },
    money('ReturnAmount'),
    money('TotalPaid'),
    money('PendingAmount'),
    money('SalesAmount'),
    ...shares,
  ],
  detailColumns: [
    documentNo('GRNNo', 'GRNId'),
    date('GRNDate'),
    text('ItemName'),
    text('ItemCode'),
    text('Barcode'),
    text('Location'),
    text('Department'),
    text('Category'),
    text('SubCategory'),
    text('MinorCategory'),
    text('Supplier'),
    text('User'),
    price('UnitCost'),
    price('UnitSale'),
    quantity('ReceiveQty'),
    quantity('FreeQty'),
    money('GrossCost'),
    money('Discount'),
    money('VatAmt'),
    { ...money('NetPayable'), isMain: true },
    money('SalesAmount'),
    ...shares,
    stock('CurrentStock'),
  ],
};
