import type { Period } from '@/kits/reports';
import type { LEDGER } from './constants';

export type LedgerType = (typeof LEDGER)[keyof typeof LEDGER];

export interface LedgerRowDto {
  dteDate: string | null;
  strCode: string | null;
  transactionTypeName: string | null;
  officeName: string | null;
  chartOfAccSubName: string | null;
  partnerName: string | null;
  strDescription: string | null;
  subledgerHeaderId: number;
  numDebit: number;
  numCredit: number;
}

export interface LedgerTarget {
  typeId: LedgerType;
  id: number;
  name: string;
  code?: string | null;
  group?: string | null;
  mobile?: string | null;
  address?: string | null;
  branchId?: number;
  period: Period;
}

export interface LedgerEntry {
  key: number;
  voucherId: number;
  isOpening: boolean;
  date: string | null;
  code: string;
  type: string;
  branch: string;
  account: string;
  partner: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
}
