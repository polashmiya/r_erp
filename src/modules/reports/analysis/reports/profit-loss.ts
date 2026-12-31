import { money, profitOf, profitShares, quantity } from '../columns';
import { ANALYSIS_API } from '../constants';
import { toProfitLines } from '../statement';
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
  fileName: 'NetProfitLoss',
  url: ANALYSIS_API.profit,
  statement: { title: 'profit.statement', toLines: toProfitLines, hasVatChoice: true },
  toRow: (row, shape) => {
    const [cost, sale] = [Number(row[COST]), Number(row[SALE])];
    return { ...salesRow(row, shape), ProfitAmt: sale - cost, ...profitOf(cost, sale) };
  },
  amountColumns,
  detailColumns: [...soldItemColumns, ...amountColumns],
};
