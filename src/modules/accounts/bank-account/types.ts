import type { LookupItem } from '@/kits/lookups';

export interface BankAccountDto {
  BankAccountId: number;
  AccountId: number;
  BusinessUnitId: number;
  BankId: number;
  BankName: string;
  BankShortName: string;
  BankBranchId: number;
  BankBranchName: string;
  RoutingNo: string;
  BankAccHolderName: string;
  BankAccountNumber: string;
  BankAccountTypeId: number;
  BankAccountTypeName: string;
  ChartOfAccId: number;
  ChartOfAccName: string;
  ChartOfAccCode: string;
  IsActive: boolean;
  IsNonBankWallet: boolean;
  LimitAmount: number;
  Signatory: string | null;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface BankAccountRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  BankId: number;
  BankBranchId: number;
  BankAccountTypeId: number;
  ChartOfAccId: number;
  BankAccHolderName: string;
  BankAccountNumber: string;
  IsNonBankWallet: boolean;
  LimitAmount: number;
  Signatory: string | null;
  IsActive: boolean;
}

export interface BankAccountFormValues {
  BankAccHolderName: string;
  BankAccountNumber: string;
  BankId?: number;
  BankBranchId?: number;
  BankAccountTypeId?: number;
  ChartOfAccId?: number;
  LimitAmount?: number | null;
  Signatory: string;
  IsActive: boolean;
}

export interface BankAccountTransactionDto {
  TransactionDate: string;
  BranchName: string;
  TransactionTypeName: string;
  Narration: string;
  SubLedgerCode: string;
  Debit: number;
  Credit: number;
  Balance: number;
}

export interface BankAccountDetailDto {
  BankAccount: BankAccountDto;
  FromDate: string | null;
  ToDate: string | null;
  OpeningBalance: number;
  TotalDebit: number;
  TotalCredit: number;
  ClosingBalance: number;
  Transactions: BankAccountTransactionDto[];
}

export interface AccountsLookupDto {
  Id: number;
  Name: string;
  Code: string | null;
}

export interface AccountsOption extends LookupItem {
  code: string | null;
}

export interface BankBranchFormValues {
  BankBranchName: string;
  RoutingNo?: string;
  District?: string;
  BankBranchCode?: string;
  BranchAddress?: string;
}

export interface StatementPeriod {
  from: string | null;
  to: string | null;
}
