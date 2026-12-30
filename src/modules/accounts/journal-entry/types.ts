import type { DocumentFilters, DocumentStatus } from '@/kits/documents';
import type { VOUCHER } from './constants';

export type VoucherType = (typeof VOUCHER)[keyof typeof VOUCHER];

export interface JournalRowDto {
  SubLedgerHeaderId: number;
  JournalVoucherHeaderId: number;
  Code: string;
  TransactionDate: string;
  BranchId: number;
  BranchName: string;
  TransactionTypeName: string;
  Narration: string | null;
  ManualNarration: string | null;
  Remarks: string | null;
  Amount: number;
  Status?: DocumentStatus;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string;
}

export interface JournalFilters extends DocumentFilters {
  branchId: string | null;
  transactionTypeId: string | null;
}

export interface ApproveJournalVoucherDto {
  JournalVoucherHeaderId: number;
  Status: boolean;
  RejectReason: string | null;
}

export interface JournalAccessDto {
  UserId: number;
  IsMasterUser: boolean;
}

export interface JournalOptionDto {
  Value: number;
  Label: string;
  Code: string | null;
}

export interface VoucherLine {
  key: number;
  ChartOfAccId: number;
  ChartOfAccCode: string;
  ChartOfAccName: string;
  PartnerId: number | null;
  PartnerName: string | null;
  IsDebit: boolean;
  Amount: number | null;
  Remarks: string;
}

export interface VoucherFormValues {
  TemplateId?: number;
  VoucherTypeId: VoucherType;
  TransactionDate: string;
  BranchId?: number;
  CashAccountId?: number;
  BankAccountId?: number;
  InstrumentType: string;
  InstrumentNo: string;
  InstrumentDate: string | null;
  ControlAmount: number | null;
  ManualNarration: string;
  Remarks: string;
  lines: VoucherLine[];
}

export interface VoucherRowRequestDto {
  ChartOfAccId: number;
  PartnerId: number | null;
  PartnerTypeCode: string | null;
  IsDebit?: boolean;
  Amount: number;
  Remarks: string | null;
}

export interface VoucherRequestDto {
  JournalVoucherHeaderId?: number;
  AccountId: number;
  BusinessUnitId: number;
  BranchId: number;
  VoucherTypeId: number;
  TransactionDate: string;
  ManualNarration: string | null;
  Remarks: string | null;
  StrAttachmentId: string | null;
  CashAccountId?: number | null;
  BankAccountId?: number | null;
  InstrumentType?: string | null;
  InstrumentNo?: string | null;
  InstrumentDate?: string | null;
  Rows: VoucherRowRequestDto[];
}

export interface VoucherTemplateRequestDto extends VoucherRequestDto {
  TemplateId?: number;
  TemplateName: string;
  ControlAmount: number | null;
}

export interface VoucherTemplateRowDto {
  ChartOfAccId: number;
  ChartOfAccCode: string;
  ChartOfAccName: string;
  PartnerId: number | null;
  PartnerTypeCode: string | null;
  PartnerName: string | null;
  IsDebit: boolean;
  Amount: number;
  Remarks: string | null;
}

export interface VoucherTemplateDto {
  TemplateId: number;
  TemplateName: string;
  VoucherTypeId: VoucherType;
  BranchId: number | null;
  ControlAmount: number | null;
  ManualNarration: string | null;
  Remarks: string | null;
  CashAccountId: number | null;
  BankAccountId: number | null;
  InstrumentType: string | null;
  Rows: VoucherTemplateRowDto[];
}
