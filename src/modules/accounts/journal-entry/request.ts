import dayjs from 'dayjs';
import type { VoucherDto } from '@/kits/vouchers';
import type { BusinessUnit } from '@/shared/session';
import { API_DATE_FORMAT } from '@/shared/utils';
import { INSTRUMENT_TYPES, JOURNAL_LIST_DAYS, VOUCHER } from './constants';
import { hasSides, isBank, isCash, isReceive, newKey, partnerTypeOf } from './lines';
import type {
  ApproveJournalVoucherDto,
  JournalFilters,
  VoucherFormValues,
  VoucherLine,
  VoucherRequestDto,
  VoucherTemplateDto,
  VoucherTemplateRequestDto,
  VoucherType,
} from './types';

const today = () => dayjs().format(API_DATE_FORMAT);
const dayOf = (value: string) => dayjs(value).format(API_DATE_FORMAT);
const textOrNull = (value: string) => value.trim() || null;

export const newJournalFilters = (): JournalFilters => ({
  fromDate: dayjs().subtract(JOURNAL_LIST_DAYS, 'day').format(API_DATE_FORMAT),
  toDate: today(),
  branchId: null,
  transactionTypeId: null,
});

export const APPROVAL_FILTERS: JournalFilters = {
  fromDate: null,
  toDate: null,
  branchId: null,
  transactionTypeId: null,
};

export const toApprovalRequest = (
  ids: number[],
  Status: boolean,
  RejectReason: string | null,
): ApproveJournalVoucherDto[] =>
  ids.map((JournalVoucherHeaderId) => ({ JournalVoucherHeaderId, Status, RejectReason }));

export const NO_ENTRY = {
  TemplateId: undefined,
  ControlAmount: null,
  ManualNarration: '',
  Remarks: '',
  lines: [],
} satisfies Partial<VoucherFormValues>;

export const newVoucher = (): VoucherFormValues => ({
  ...NO_ENTRY,
  VoucherTypeId: VOUCHER.journal,
  TransactionDate: today(),
  InstrumentType: INSTRUMENT_TYPES[0],
  InstrumentNo: '',
  InstrumentDate: today(),
});

export const nextVoucher = (values: VoucherFormValues): VoucherFormValues => ({
  ...values,
  ...NO_ENTRY,
  InstrumentNo: '',
});

type SavedRow = Omit<VoucherLine, 'key' | 'Remarks'> & { Amount: number; Remarks: string | null };

const toLine = (row: SavedRow, IsDebit: boolean): VoucherLine => ({
  key: newKey(),
  ChartOfAccId: row.ChartOfAccId,
  ChartOfAccCode: row.ChartOfAccCode,
  ChartOfAccName: row.ChartOfAccName,
  PartnerId: row.PartnerId,
  PartnerName: row.PartnerName,
  IsDebit,
  Amount: Math.abs(row.Amount),
  Remarks: row.Remarks ?? '',
});

export function cashBankRowOf(voucher: VoucherDto) {
  const type = voucher.VoucherTypeId as VoucherType;
  if (hasSides(type)) return undefined;
  return voucher.Rows.find((row) => (isReceive(type) ? row.Amount > 0 : row.Amount < 0));
}

export function toVoucherValues(voucher: VoucherDto): VoucherFormValues {
  const type = voucher.VoucherTypeId as VoucherType;
  const own = cashBankRowOf(voucher);
  return {
    VoucherTypeId: type,
    TransactionDate: dayOf(voucher.TransactionDate),
    BranchId: voucher.BranchId,
    CashAccountId: isCash(type) ? own?.ChartOfAccId : undefined,
    BankAccountId: voucher.BankAccountId ?? undefined,
    InstrumentType: voucher.InstrumentType ?? INSTRUMENT_TYPES[0],
    InstrumentNo: voucher.InstrumentNo ?? '',
    InstrumentDate: voucher.InstrumentDate && dayOf(voucher.InstrumentDate),
    ControlAmount: null,
    ManualNarration: voucher.ManualNarration ?? '',
    Remarks: voucher.Remarks ?? '',
    lines: voucher.Rows.filter((row) => row !== own).map((row) =>
      toLine(row, hasSides(type) && row.Amount > 0),
    ),
  };
}

export const templateValues = (template: VoucherTemplateDto): Partial<VoucherFormValues> => ({
  TemplateId: template.TemplateId,
  BranchId: template.BranchId ?? undefined,
  CashAccountId: template.CashAccountId ?? undefined,
  BankAccountId: template.BankAccountId ?? undefined,
  InstrumentType: template.InstrumentType ?? INSTRUMENT_TYPES[0],
  ControlAmount: template.ControlAmount,
  ManualNarration: template.ManualNarration ?? '',
  Remarks: template.Remarks ?? '',
  lines: template.Rows.map((row) => toLine(row, hasSides(template.VoucherTypeId) && row.IsDebit)),
});

export function toVoucherRequest(
  bu: BusinessUnit,
  values: VoucherFormValues,
  saved?: VoucherDto,
): VoucherRequestDto {
  const type = values.VoucherTypeId;
  const sides = hasSides(type);
  const bank = isBank(type);
  return {
    ...(saved && { JournalVoucherHeaderId: saved.JournalVoucherHeaderId ?? 0 }),
    AccountId: bu.accountId,
    BusinessUnitId: bu.businessUnitId,
    BranchId: values.BranchId ?? 0,
    VoucherTypeId: type,
    TransactionDate: values.TransactionDate,
    ManualNarration: textOrNull(values.ManualNarration),
    Remarks: textOrNull(values.Remarks),
    StrAttachmentId: saved?.StrAttachmentId ?? null,
    ...(!sides && {
      CashAccountId: (isCash(type) && values.CashAccountId) || null,
      BankAccountId: (bank && values.BankAccountId) || null,
      InstrumentType: bank ? values.InstrumentType : null,
      InstrumentNo: bank ? textOrNull(values.InstrumentNo) : null,
      InstrumentDate: bank ? values.InstrumentDate : null,
    }),
    Rows: values.lines.map((line) => ({
      ChartOfAccId: line.ChartOfAccId,
      PartnerId: line.PartnerId,
      PartnerTypeCode: (line.PartnerId && partnerTypeOf(line.ChartOfAccId)) || null,
      ...(sides && { IsDebit: line.IsDebit }),
      Amount: line.Amount ?? 0,
      Remarks: textOrNull(line.Remarks),
    })),
  };
}

export const toTemplateRequest = (
  bu: BusinessUnit,
  values: VoucherFormValues,
  name: string,
  templateId?: number,
): VoucherTemplateRequestDto => ({
  ...toVoucherRequest(bu, values),
  ...(templateId && { TemplateId: templateId }),
  TemplateName: name.trim(),
  ControlAmount: values.ControlAmount || null,
});
