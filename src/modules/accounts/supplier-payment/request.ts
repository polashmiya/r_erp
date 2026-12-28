import dayjs from 'dayjs';
import { roundAmount } from '@/kits/documents';
import type { BusinessUnit } from '@/shared/session';
import { API_DATE_FORMAT } from '@/shared/utils';
import type {
  DueFilters,
  GrnPaymentDto,
  PaymentFormValues,
  PaymentHeaderDto,
  PaymentHeads,
  PaymentLine,
  PaymentRowDto,
  SupplierDues,
  SupplierFilters,
  SupplierPaymentDto,
} from './types';

const NO_DATES = { fromDate: null, toDate: null };

export const DUE_FILTERS: DueFilters = { ...NO_DATES, branchId: null };
export const SUPPLIER_FILTERS: SupplierFilters = { ...NO_DATES, supplierId: null };

const today = () => dayjs().format(API_DATE_FORMAT);

export const newPayment = (): PaymentFormValues => ({
  mode: 'cash',
  paymentDate: today(),
  paymentType: 'Cheque',
  instrumentDate: today(),
  lines: [],
});

const text = (value?: string | null) => value?.trim() ?? '';

function toHeader(
  bu: BusinessUnit,
  values: PaymentFormValues,
  { chartOfAccId, bank, adjustment }: PaymentHeads,
): PaymentHeaderDto {
  return {
    accountId: bu.accountId,
    accountName: bu.accountName,
    businessUnitId: bu.businessUnitId,
    businessUnitName: bu.name,
    branchId: values.branchId ?? 0,
    paymentDate: values.paymentDate,
    isBank: !!bank,
    bankAccountId: bank?.value ?? 0,
    bankAccountNumber: bank?.label ?? '',
    instrumentNo: bank ? text(values.instrumentNo) : '',
    instrumentDate: bank ? (values.instrumentDate ?? null) : null,
    payeeName: bank ? text(values.payeeName) : '',
    salesForceId: 0,
    salesForceName: '',
    chartofAccId: chartOfAccId,
    remarks: text(values.remarks),
    adjustingChartOfAccId: adjustment?.value ?? 0,
    adjustingChartOfAccName: adjustment?.label ?? '',
    adjustingPartnerId: 0,
    advanceAmount: 0,
    isClearInvoice: values.mode === 'clear',
    moneyReceiptNo: text(values.moneyReceiptNo),
  };
}

const toRow = (line: PaymentLine): PaymentRowDto => ({
  paidAmount: roundAmount(line.rowAmount ?? 0),
  discountAmount: roundAmount(line.discount ?? 0),
  adjustmentAmount: roundAmount(line.adjustmentAmount ?? 0),
  vds: roundAmount(line.vds ?? 0),
  tds: roundAmount(line.tds ?? 0),
  purchaseReceiveId: line.purchaseReceiveId,
  purchaseReceiveCode: line.purchaseReceiveCode,
});

export const toSupplierPayment = (
  bu: BusinessUnit,
  values: PaymentFormValues,
  heads: PaymentHeads,
  dues: SupplierDues,
): SupplierPaymentDto => ({
  header: {
    ...toHeader(bu, values, heads),
    paymentType: heads.bank ? values.paymentType : '',
    supplierId: dues.supplierId,
    supplierName: dues.row[0]?.supplierName ?? '',
    salesForceId: heads.employee?.value ?? 0,
    salesForceName: heads.employee?.label ?? '',
    advanceAmount: values.advanceAmount ?? 0,
    loanAdjustmentId: 0,
    additionalChartofAccId: values.additionalChartofAccId ?? 0,
    additionalAmount: values.additionalAmount ?? 0,
  },
  row: values.lines.map(toRow),
  strAttachmentlink: '',
});

export const toGrnPayment = (
  bu: BusinessUnit,
  values: PaymentFormValues,
  heads: PaymentHeads,
): GrnPaymentDto => ({
  header: toHeader(bu, values, heads),
  row: values.lines.map((line) => ({
    supplierId: line.supplierId,
    supplierName: line.supplierName ?? '',
    ...toRow(line),
  })),
});
