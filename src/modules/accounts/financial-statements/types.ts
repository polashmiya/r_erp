import type { LedgerTarget, LedgerType } from '@/kits/ledger';
import type { Period } from '@/kits/reports';
import type { JournalOptionDto } from '../journal-entry/types';
import type { REPORTS, TREE_KINDS, VIEWS } from './constants';

export type ReportType = (typeof REPORTS)[number];
export type StatementView = (typeof VIEWS)[ReportType][number];

export type PartnerOption = JournalOptionDto;

export interface StatementFilters {
  view: StatementView;
  ledgerType: LedgerType;
  period: Period;
  asOf: string;
  months: Period;
  branchId?: number;
  branchIds: number[];
  accountIds: number[];
  accountId?: number;
  partnerGroupId?: number;
  partner?: PartnerOption;
  search: string;
}

export interface StatementOptions {
  showZero: boolean;
  onlyAdvances: boolean;
  whole: boolean;
}

export interface StatementLine {
  key: string;
  kind: (typeof TREE_KINDS)[number] | 'account' | 'part' | 'line' | 'total';
  depth: number;
  code?: string | null;
  name: string;
  detail?: string | null;
  values: number[];
  items?: StatementLine[];
  ledger?: LedgerTarget;
}

export interface StatementColumn {
  key: string;
  title: string;
  isLink?: boolean;
}

export interface Statement {
  columns: StatementColumn[];
  lines: StatementLine[];
  total?: { name: string; values: number[] };
  difference?: number;
}

export interface LedgerSummaryDto {
  intReffId: number;
  strCode: string | null;
  strName: string | null;
  numOpening: number;
  numDebit: number;
  numCredit: number;
  numClosing: number;
  mobileNo: string | null;
  strAddress: string | null;
  partnerGroupName?: string | null;
  officeId?: number;
  officeName?: string | null;
}

type BalancesDto = {
  numDebit: number;
  numCredit: number;
  numDebitOpening: number;
  numCreditOpening: number;
  numDebitClosing: number;
  numCreditClosing: number;
} & Partial<Record<`${string}_Debit` | `${string}_Credit`, number>>;

export type TrialPartnerDto = BalancesDto & { PartnerGroupName: string | null };

export type TrialRowDto = BalancesDto & {
  ChartOfAccId: number;
  ChartOfAccCode: string | null;
  ChartOfAccName: string;
  ChartOfAccGroupId: number;
  ChartOfAccGroupCode: string | null;
  ChartOfAccGroupName: string;
  ChartOfAccClassId: number;
  ChartOfAccClassCode: string | null;
  ChartOfAccClassName: string;
  ChartOfAccCategoryId: number;
  ChartOfAccCategoryCode: string | null;
  ChartOfAccCategoryName: string;
  OfficeId?: number;
  OfficeName?: string | null;
  PartnerGL?: string | null;
  isAvailable: boolean;
};

export interface StatementAccountDto {
  chartOfAccId: number;
  chartOfAccCode: string | null;
  chartOfAccName: string;
  chartOfAccGroupId: number;
  chartOfAccGroupCode: string | null;
  chartOfAccGroupName: string;
  chartOfAccClassCode: string | null;
  chartOfAccClassName: string;
  chartOfAccCategoryCode: string | null;
  chartOfAccCategoryName: string;
  officeId: number;
  officeName: string | null;
  amount: number;
  partnerGroupCategory?: { partnerGroupName: string | null; amount: number }[] | null;
}

export interface IncomeStatementDto {
  salesRevenueList: StatementAccountDto[];
  costOfGoodsSoldList: StatementAccountDto[];
  operatingExpense: StatementAccountDto[];
  otherIncome: StatementAccountDto[];
  discountAllowed: number | { officeName: string | null; discountAllowed: number }[];
  netSales: number;
  grossProfit: number;
  totalOperatingExpense: number;
  incomeFromOperation: number;
  totalOtherIncome: number;
  netIncome: number;
}

export interface ComparedPeriodDto {
  headName: string;
  serialNo: number;
  currentAmount: number;
  previousAmount: number;
  beforePreviousAmount: number;
  isSubtotal: boolean;
}

export interface ComparedMonthsDto {
  header: string | null;
  financialData: string | null;
}

export type ComparedMonthRow = {
  HeadName: string;
  SerialNo: number;
  isSubtotal: boolean;
} & Record<string, unknown>;

export interface BalanceSheetDto {
  nonCurrentAssets: StatementAccountDto[];
  currentAssets: StatementAccountDto[];
  totalAssets: number;
  nonCurrentLiabilities: StatementAccountDto[];
  currentLiabilities: StatementAccountDto[];
  equity: StatementAccountDto[];
}

export interface LedgerAccountDto {
  Value: number;
  Label: string;
  Code: string | null;
  CategoryId: number;
}

export interface PartnerGroupDto {
  PartnerGroupId: number;
  PartnerGroupName: string;
  PartnerTypeName: string;
}
