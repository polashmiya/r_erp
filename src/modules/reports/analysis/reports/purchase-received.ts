import { paths } from '@/config/paths';
import { date, documentNo, money, price, profitShares, quantity, stock, text } from '../columns';
import { ANALYSIS_API, PURCHASE_RECEIVED_LOCATION } from '../constants';
import type { AnalysisReport } from '../types';
import { purchaseViews } from './purchase';

const shares = profitShares('NetPayable', 'SalesAmount');

export const purchaseReceived: AnalysisReport = {
  ...purchaseViews,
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
