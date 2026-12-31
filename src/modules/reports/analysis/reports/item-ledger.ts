import { date, dateTime, main, price, quantity, signed, stock, text } from '../columns';
import { ANALYSIS_API, CLASS_FILTERS, MAX_ITEMS, PLACE_FILTERS } from '../constants';
import type { AnalysisReport, AnalysisRow } from '../types';

const prices = [
  price('AverageCostPrice', 'analysis.AvgCost'),
  price('LastCostPrice'),
  price('SalesPrice', 'analysis.CurrentSalesPrice'),
];

export const itemLedger: AnalysisReport = {
  key: 'ledger',
  fileName: 'ItemLedger',
  url: ANALYSIS_API.itemHistory,
  required: { filter: 'itemIds', max: MAX_ITEMS },
  filters: [...PLACE_FILTERS, 'supplierIds', ...CLASS_FILTERS, 'itemIds', 'transactionTypeIds'],
  rowIds: { itemIds: 'ItemID' },
  toRow: ({ HeaderJson, ...row }) => {
    const item = JSON.parse(String(HeaderJson || '{}')) as AnalysisRow;
    const filled = Object.entries(row).filter(([, value]) => value !== '-');
    return { ...item, ...Object.fromEntries(filled), DimId: row.ItemID, DimName: item.ItemName };
  },
  views: { item: 0 },
  groups: {},
  groupsOf: () => [],
  measures: [],
  itemColumns: [
    text('Barcode'),
    text('SupplierName', 'analysis.Supplier'),
    date('CreatedTime'),
    text('SalesSetupType'),
    ...prices,
  ],
  amountColumns: [
    quantity('Opening'),
    quantity('PurchaseQty'),
    quantity('PurReturnQty'),
    quantity('SalesQty'),
    quantity('SalesReturnQty'),
    quantity('TransferInQty'),
    quantity('TransferOutQty'),
    quantity('TransferReturnQty'),
    quantity('ConvInQty'),
    quantity('ConvOutQty'),
    quantity('StockAudit'),
    quantity('AdjQty'),
    quantity('DisposeQty'),
    main(quantity('ClosingStock')),
  ],
  detailColumns: [
    date('TransDate'),
    dateTime('ActionDate'),
    text('TransactionTypeName'),
    text('LocationName'),
    text('PartnerName'),
    text('RefNo'),
    signed(stock('TransQty')),
    price('SalePrice'),
    price('UnitCost'),
    price('TotalSales'),
    price('TotalCost'),
    main(stock('BalanceQty')),
  ],
  detailsLabel: 'analysis.oneItem',
  ledger: {
    url: ANALYSIS_API.itemHistoryLines,
    facts: [
      text('Barcode'),
      text('SupplierName', 'analysis.Supplier'),
      ...prices,
      stock('TotalPurchaseQty'),
      stock('TotalSalesQty'),
    ],
  },
};
