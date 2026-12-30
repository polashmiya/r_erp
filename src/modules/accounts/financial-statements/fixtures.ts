import type { TFunction } from 'i18next';
import { newStatementFilters } from './request';
import type {
  LedgerSummaryDto,
  StatementAccountDto,
  StatementFilters,
  StatementOptions,
  TrialRowDto,
} from './types';

export const t = ((key: string, values?: object) =>
  values ? `${key} ${Object.values(values).join(' ')}` : key) as unknown as TFunction;

export const noOptions: StatementOptions = { showZero: false, onlyAdvances: false, whole: false };

export const filtersOf = (filters: Partial<StatementFilters> = {}): StatementFilters => ({
  ...newStatementFilters(),
  period: ['2026-10-01', '2026-10-31'],
  asOf: '2026-10-31',
  months: ['2026-09-01', '2026-10-31'],
  ...filters,
});

export const accountOf = (row: Partial<StatementAccountDto>): StatementAccountDto => ({
  chartOfAccId: 1,
  chartOfAccCode: 'ZZT-1',
  chartOfAccName: 'ZZT account',
  chartOfAccGroupId: 1,
  chartOfAccGroupCode: '1',
  chartOfAccGroupName: 'ZZT group',
  chartOfAccClassCode: '11',
  chartOfAccClassName: 'ZZT class',
  chartOfAccCategoryCode: '111',
  chartOfAccCategoryName: 'ZZT category',
  officeId: 0,
  officeName: null,
  amount: 0,
  ...row,
});

export const trialRowOf = (row: Partial<TrialRowDto>): TrialRowDto =>
  ({
    ChartOfAccId: 1,
    ChartOfAccCode: 'ZZT-1',
    ChartOfAccName: 'ZZT account',
    ChartOfAccGroupId: 1,
    ChartOfAccGroupCode: '1',
    ChartOfAccGroupName: `ZZT group ${row.ChartOfAccGroupId ?? 1}`,
    ChartOfAccClassId: 1,
    ChartOfAccClassCode: '11',
    ChartOfAccClassName: 'ZZT class',
    ChartOfAccCategoryId: 1,
    ChartOfAccCategoryCode: '111',
    ChartOfAccCategoryName: 'ZZT category',
    numDebit: 0,
    numCredit: 0,
    numDebitOpening: 0,
    numCreditOpening: 0,
    numDebitClosing: 0,
    numCreditClosing: 0,
    isAvailable: true,
    ...row,
  }) as TrialRowDto;

export const ledgerRowOf = (row: Partial<LedgerSummaryDto>): LedgerSummaryDto => ({
  intReffId: 1,
  strCode: 'ZZT-1',
  strName: 'ZZT name',
  numOpening: 0,
  numDebit: 0,
  numCredit: 0,
  numClosing: 0,
  mobileNo: null,
  strAddress: null,
  ...row,
});
