import { paths } from '@/config/paths';
import { date, documentNo, money, price, quantity, signed, stock, text } from '../columns';
import { ANALYSIS_API, STOCK_ADJUSTMENT_LOCATION } from '../constants';
import type { AnalysisReport } from '../types';
import { itemFields, monthViews, stockViews } from './stock';

const cost = signed({ ...money('AdjustmentCost'), isMain: true });
const adjusted = [
  quantity('AdjustmentQty'),
  signed(quantity('StockDiff')),
  cost,
  signed(money('AdjustmentSale')),
];
const amountColumns = [quantity('StockAtAdjustment'), ...adjusted];

export const stockAdjustment: AnalysisReport = {
  ...stockViews,
  key: 'adjusted',
  location: STOCK_ADJUSTMENT_LOCATION,
  fileName: 'StockAdjustment',
  url: ANALYSIS_API.adjusted,
  documents: {
    url: ANALYSIS_API.adjustments,
    param: 'adjustmentIds',
    field: 'AdjustmentNo',
    viewPath: paths.stockAdjustmentView,
    idField: 'ItemAdjustmentId',
  },
  measures: [
    { id: 1, label: 'analysis.StockAtAdjustment' },
    { id: 2, label: 'analysis.AdjustmentQty' },
    { id: 3, label: 'analysis.TotalAdjustments', isCount: true },
    { id: 4, label: 'analysis.AdjustmentCost' },
    { id: 5, label: 'analysis.AdjustmentSale' },
    { id: 6, label: 'analysis.StockDiff' },
  ],
  documentColumns: [date('AdjustmentDate'), text('CreatedBy'), text('Warehouse'), text('Remarks')],
  countColumn: quantity('TotalAdjustments'),
  amountColumns,
  detailColumns: [
    documentNo('AdjustmentNo', 'ItemAdjustmentId'),
    date('AdjustmentDate'),
    ...itemFields,
    ...amountColumns,
  ],
  months: { url: ANALYSIS_API.adjustedByMonth, views: monthViews, columns: adjusted },
  movement: {
    url: ANALYSIS_API.adjustmentMovement,
    columns: [
      text('Barcode'),
      text('ItemName'),
      text('Uom'),
      text('Category'),
      text('Supplier'),
      price('CurrentAvgCost'),
      quantity('OpeningQty'),
      ...[
        'ReceivedQty',
        'ReturnQty',
        'SoldQty',
        'TransferInQty',
        'TransferOutQty',
        'ConversionInQty',
        'ConversionOutQty',
        'AuditQty',
        'DisposeQty',
      ].map((field) => signed(quantity(field))),
      quantity('StockQty'),
      quantity('PhysicalQty'),
      signed({ ...quantity('AdjustmentQty'), label: 'analysis.StockDiff' }),
      price('PerQtyCost'),
      cost,
      signed(stock('PerDayAvgAdjQty')),
    ],
    facts: [
      stock('NumberOfDays'),
      stock('PerDayAvgReceivedQty'),
      stock('PerDayAvgSalesQty'),
      signed(stock('PerDayAvgAdjustmentQty')),
      signed(price('PerDayAvgAdjustmentAmt')),
      signed({ ...text('PerDayShortExcessRatioPct'), format: 'percent' }),
    ],
  },
};
