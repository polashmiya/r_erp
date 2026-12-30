import { money, price, profitOf, profitShares, quantity, text } from '../columns';
import {
  ANALYSIS_API,
  MAX_SUPPLIERS,
  PLACE_FILTERS,
  SUPPLIER_ANALYSIS_LOCATION,
} from '../constants';
import type { AnalysisReport } from '../types';

const moved = [
  quantity('RcvQty'),
  money('RcvAmt'),
  quantity('RetQty'),
  money('RetAmt'),
  quantity('SoldQty'),
  money('SoldAmtCost'),
  { ...money('SoldAmtSale'), isMain: true },
  { ...quantity('TrInQty'), label: 'analysis.TransferInQty' },
  { ...quantity('TrOutQty'), label: 'analysis.TransferOutQty' },
  { ...quantity('ConInQty'), label: 'analysis.ConversionInQty' },
  { ...quantity('ConOutQty'), label: 'analysis.ConversionOutQty' },
];
const left = [
  { ...quantity('StockQty'), label: 'analysis.Stock' },
  money('StockAmtCost'),
  money('StockAmtSale'),
  ...profitShares('SoldAmtCost', 'SoldAmtSale'),
];

export const supplierAnalysis: AnalysisReport = {
  key: 'bySupplier',
  location: SUPPLIER_ANALYSIS_LOCATION,
  fileName: 'SupplierAnalysis',
  url: ANALYSIS_API.bySupplier,
  filters: [...PLACE_FILTERS, 'supplierIds'],
  noIds: '0',
  maxSuppliers: MAX_SUPPLIERS,
  toRow: (row) => ({
    ...row,
    ...profitOf(Number(row.SoldAmtCost), Number(row.SoldAmtSale)),
    DimId: row.SupplierID,
    DimName: row.SupplierName,
  }),
  views: { supplier: 1 },
  groups: {},
  groupsOf: () => [],
  measures: [],
  amountColumns: [
    ...moved,
    { ...quantity('AuditQty'), isOptional: true },
    quantity('AdjQty'),
    money('AdjAmtCost'),
    quantity('DispQty'),
    money('DispAmtCost'),
    ...left,
  ],
  detailColumns: [
    text('Barcode'),
    text('ItemName'),
    price('AvgCost'),
    price('CurrentCostPrice'),
    price('CurrentSalesPrice'),
    ...moved,
    quantity('AdjQty'),
    ...left,
  ],
};
