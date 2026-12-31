import { money, profitOf, profitShares, quantity } from '../columns';
import { ANALYSIS_API, PROFIT_LOSS_LOCATION } from '../constants';
import type { AnalysisReport } from '../types';
import { salesRow, salesViews, soldItemColumns } from './sales';

const COST = 'CostAmt';
const SALE = 'NetSaleAmt';

const amountColumns = [
  quantity('QTY'),
  money(COST),
  { ...money('GrossSaleAmt'), isOptional: true },
  money(SALE),
  { ...money('ProfitAmt'), isMain: true },
  ...profitShares(COST, SALE),
];

export const profitLoss: AnalysisReport = {
  ...salesViews,
  key: 'profit',
  location: PROFIT_LOSS_LOCATION,
  fileName: 'NetProfitLoss',
  url: ANALYSIS_API.profit,
  hasStatement: true,
  toRow: (row, shape) => {
    const [cost, sale] = [Number(row[COST]), Number(row[SALE])];
    return { ...salesRow(row, shape), ProfitAmt: sale - cost, ...profitOf(cost, sale) };
  },
  amountColumns,
  detailColumns: [...soldItemColumns, ...amountColumns],
};
