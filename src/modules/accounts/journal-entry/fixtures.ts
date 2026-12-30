import type { VoucherDto, VoucherRowDto } from '@/kits/vouchers';
import type { BusinessUnit } from '@/shared/session';
import type { VoucherLine, VoucherTemplateDto } from './types';

export const unit = { accountId: 1, businessUnitId: 2 } as BusinessUnit;

export const lineOf = (id: number, changes: Partial<VoucherLine> = {}): VoucherLine => ({
  key: id,
  ChartOfAccId: id,
  ChartOfAccCode: `0101${id}`,
  ChartOfAccName: `ZZT account ${id}`,
  PartnerId: null,
  PartnerName: null,
  IsDebit: false,
  Amount: 100,
  Remarks: '',
  ...changes,
});

export const rowOf = (id: number, Amount: number): VoucherRowDto => ({
  ChartOfAccId: id,
  ChartOfAccCode: `0101${id}`,
  ChartOfAccName: `ZZT account ${id}`,
  PartnerId: null,
  PartnerName: null,
  Amount,
  IsDebit: Amount > 0,
  Remarks: null,
});

export const voucher: VoucherDto = {
  JournalVoucherHeaderId: 7,
  SubLedgerHeaderId: null,
  Code: 'ZZT-1',
  VoucherTypeId: 4,
  VoucherTypeName: 'ZZT bank payment',
  TransactionDate: '2026-12-20T14:39:49.28',
  BranchId: 3,
  BranchName: 'ZZT branch',
  Narration: 'ZZT auto',
  ManualNarration: 'ZZT typed',
  Remarks: null,
  BankAccountId: 9,
  BankChartOfAccId: 90,
  StrAttachmentId: 'zzt-file',
  InstrumentNo: 'ZZT-5',
  InstrumentDate: '2026-12-21T00:00:00',
  InstrumentType: 'RTGS',
  Status: 'Pending',
  IsManual: true,
  RejectReason: null,
  ApproveByName: null,
  ApproveDate: null,
  CreatedByName: 'ZZT user',
  CreatedAt: '2026-12-20T14:39:49.28',
  Rows: [rowOf(90, -300), rowOf(20, 200), rowOf(21, 100)],
  AuditLog: [],
};

export const template: VoucherTemplateDto = {
  TemplateId: 5,
  TemplateName: 'ZZT rent',
  VoucherTypeId: 5,
  BranchId: 3,
  ControlAmount: 500,
  ManualNarration: 'ZZT rent',
  Remarks: null,
  CashAccountId: null,
  BankAccountId: null,
  InstrumentType: null,
  Rows: [
    { ...rowOf(20, 400), PartnerTypeCode: null },
    { ...rowOf(21, 400), PartnerTypeCode: null, IsDebit: false },
  ],
};
