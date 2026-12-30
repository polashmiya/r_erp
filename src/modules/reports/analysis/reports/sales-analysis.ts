import { money, percent, quantity, shareOf } from '../columns';
import { ANALYSIS_API, SALES_ANALYSIS_LOCATION } from '../constants';
import type { AnalysisReport } from '../types';
import { salesRow, salesViews, soldItemColumns } from './sales';

const amountColumns = [
  quantity('QTY'),
  money('CostAmt'),
  money('GrossSaleAmt'),
  money('DiscountAmt'),
  { ...money('NetSaleAmt'), isMain: true },
  money('VatAmt'),
  percent('GMgross', ({ CostAmt, GrossSaleAmt }) => shareOf(GrossSaleAmt! - CostAmt!, CostAmt!)),
  percent('GMnet', ({ CostAmt, NetSaleAmt }) => shareOf(NetSaleAmt! - CostAmt!, NetSaleAmt!)),
];

export const salesAnalysis: AnalysisReport = {
  ...salesViews,
  key: 'sales',
  location: SALES_ANALYSIS_LOCATION,
  fileName: 'SalesAnalysis',
  url: ANALYSIS_API.sales,
  toRow: salesRow,
  amountColumns,
  detailColumns: [...soldItemColumns, ...amountColumns],
};
