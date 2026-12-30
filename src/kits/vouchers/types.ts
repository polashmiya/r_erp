import type { DocumentStatus } from '@/kits/documents';

export interface VoucherRowDto {
  ChartOfAccId: number;
  ChartOfAccCode: string;
  ChartOfAccName: string;
  PartnerId: number | null;
  PartnerName: string | null;
  Amount: number;
  IsDebit: boolean;
  Remarks: string | null;
}

export interface VoucherAuditLogDto {
  JournalVoucherAuditLogId: number;
  OldTransactionDate: string;
  NewTransactionDate: string | null;
  Remarks: string;
  ActionByName: string;
  ActionAt: string;
}

export interface VoucherDto {
  JournalVoucherHeaderId: number | null;
  SubLedgerHeaderId: number | null;
  Code: string;
  VoucherTypeId: number;
  VoucherTypeName: string;
  TransactionDate: string;
  BranchId: number;
  BranchName: string | null;
  Narration: string | null;
  ManualNarration: string | null;
  Remarks: string | null;
  BankAccountId: number | null;
  BankChartOfAccId: number | null;
  StrAttachmentId: string | null;
  InstrumentNo: string | null;
  InstrumentDate: string | null;
  InstrumentType: string | null;
  Status: DocumentStatus;
  IsManual: boolean;
  RejectReason: string | null;
  ApproveByName: string | null;
  ApproveDate: string | null;
  CreatedByName: string;
  CreatedAt: string;
  Rows: VoucherRowDto[];
  AuditLog: VoucherAuditLogDto[];
}

export interface VoucherRef {
  id: number;
  isPosted: boolean;
}
