import { paths } from '@/config/paths';
import { date, documentNo, money, quantity, text } from '../columns';
import { ANALYSIS_API, ITEM_DISPOSAL_LOCATION } from '../constants';
import type { AnalysisReport } from '../types';
import { itemFields, monthViews, stockViews } from './stock';

const disposed = [
  quantity('DisposeQty'),
  { ...money('DisposeCost'), isMain: true },
  money('DisposeSale'),
];
const amountColumns = [quantity('StockAtDispose'), ...disposed];

export const itemDisposal: AnalysisReport = {
  ...stockViews,
  key: 'disposed',
  location: ITEM_DISPOSAL_LOCATION,
  fileName: 'ItemDisposal',
  url: ANALYSIS_API.disposed,
  documents: {
    url: ANALYSIS_API.disposes,
    param: 'disposeIds',
    field: 'DisposeNo',
    viewPath: paths.itemDisposeView,
    idField: 'ItemDisposeId',
  },
  measures: [
    { id: 1, label: 'analysis.StockAtDispose' },
    { id: 2, label: 'analysis.DisposeQty' },
    { id: 3, label: 'analysis.TotalDisposes', isCount: true },
    { id: 4, label: 'analysis.DisposeCost' },
    { id: 5, label: 'analysis.DisposeSale' },
  ],
  documentColumns: [date('DisposeDate'), text('CreatedBy'), text('Warehouse'), text('Remarks')],
  countColumn: quantity('TotalDisposes'),
  amountColumns,
  detailColumns: [
    documentNo('DisposeNo', 'ItemDisposeId'),
    date('DisposeDate'),
    ...itemFields,
    ...amountColumns,
  ],
  months: {
    url: ANALYSIS_API.disposedByMonth,
    views: monthViews,
    columns: disposed,
  },
};
