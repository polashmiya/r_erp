import { LEDGER } from '@/kits/ledger';

export { EXPORT_INDENT } from '../chart-of-accounts/constants';

const base = '/Reports';

export const STATEMENTS_LOCATION = '/Accounts/FinancialStatements';

export const STATEMENT_API = {
  ledger: `${base}/GetLedgerReport`,
  ledgerByBranch: `${base}/GetLedgerReportBranchWise`,
  trial: `${base}/GetTrialBalanceReportSp`,
  trialByBranch: `${base}/GetTrialBalanceReportBranchWise`,
  trialByMonth: `${base}/GetTrialBalanceMonthlyPivot`,
  income: `${base}/GetIncomeStatement`,
  incomeByBranch: `${base}/GetIncomeStatementBranchWise`,
  incomeByPeriod: `${base}/ComperativeIncomeStatement`,
  incomeByMonth: `${base}/ComperativeIncomeStatementMonthWise`,
  balance: `${base}/BalanceSheetReport`,
  balanceByBranch: `${base}/BalanceSheetReportBranchWise`,
  accounts: `${base}/AllChartOfAccountDDLForLedgerView`,
  partnerGroups: `${base}/GetPartnerGroupDDL`,
};

export const REPORTS = ['ledger', 'trial', 'income', 'balance'] as const;

export const VIEWS = {
  ledger: ['standard', 'byBranch'],
  trial: ['standard', 'openingClosing', 'byBranch', 'byMonth'],
  income: ['standard', 'byPeriod', 'byMonth', 'byBranch'],
  balance: ['standard', 'byBranch'],
} as const;

export const LEDGER_TYPES = [
  LEDGER.account,
  LEDGER.bank,
  LEDGER.customer,
  LEDGER.supplier,
  LEDGER.partnersOfAccount,
];

export const LANDSCAPE_COLUMNS = 4;

export const TREE_KINDS = ['group', 'class', 'category'] as const;
export const ACCOUNT_DEPTH = TREE_KINDS.length;
export const DETAIL_LEVELS = [...TREE_KINDS, 'account'] as const;

export const TRIAL_GROUP_ORDER = [2, 1, 4, 3, 5, 6, 7, 8];
export const TRIAL_SECTIONS = { totalAssets: [2, 1], totalLiabilities: [4, 3] };

export const PARTNER_ACCOUNT_CATEGORIES = [2, 8, 29];

export const TRIAL_START = '1980-01-01';
export const TRIAL_TYPE = 3;
export const MAX_MONTHS = 12;
export const MIN_DIFFERENCE = 0.005;
export const NO_DATA = /no data found/i;
export const DEFAULT_PARTNER_GROUP = 'Default';

export const STATEMENT_FILES = {
  ledger: 'LedgerReport',
  trial: 'TrialBalance',
  income: 'IncomeStatement',
  balance: 'BalanceSheet',
};
