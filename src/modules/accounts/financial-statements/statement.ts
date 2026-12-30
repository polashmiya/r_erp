import type { TFunction } from 'i18next';
import { buildBalanceSheet } from './balance-sheet';
import {
  buildIncomeStatement,
  buildMonthComparison,
  buildPeriodComparison,
} from './income-statement';
import { buildLedger } from './ledger-summary';
import { buildTrialBalance } from './trial-balance';
import type {
  BalanceSheetDto,
  ComparedMonthsDto,
  ComparedPeriodDto,
  IncomeStatementDto,
  LedgerSummaryDto,
  ReportType,
  Statement,
  StatementFilters,
  StatementOptions,
  TrialRowDto,
} from './types';

export function buildStatement(
  report: ReportType,
  data: unknown,
  filters: StatementFilters,
  options: StatementOptions,
  t: TFunction,
): Statement {
  if (report === 'ledger') return buildLedger(data as LedgerSummaryDto[], filters, options, t);
  if (report === 'trial') return buildTrialBalance(data as TrialRowDto[], filters, options, t);
  if (report === 'balance') return buildBalanceSheet(data as BalanceSheetDto, filters, options, t);
  if (filters.view === 'byPeriod')
    return buildPeriodComparison(data as ComparedPeriodDto[], filters, t);
  if (filters.view === 'byMonth') return buildMonthComparison(data as ComparedMonthsDto[], t);
  return buildIncomeStatement(data as IncomeStatementDto, filters, options, t);
}
