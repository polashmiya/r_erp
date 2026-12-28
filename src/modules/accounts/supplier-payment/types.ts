import type { DocumentFilters } from '@/kits/documents';
import type { LookupItem } from '@/kits/lookups';
import type { AMOUNT_KEYS, BANK_PAYMENT_TYPES, PAYMENT_MODES } from './constants';

export type PaymentMode = (typeof PAYMENT_MODES)[number];
export type BankPaymentType = (typeof BANK_PAYMENT_TYPES)[number];
export type AmountKey = (typeof AMOUNT_KEYS)[number];
export type Amounts = Record<AmountKey, number | null>;

export interface LandingPageDto<Row> {
  data: Row[];
  currentPage: number;
  totalCount: number;
  pageSize: number;
}

export interface DueSupplierDto {
  sl: number;
  supplierId: number;
  supplierName: string | null;
  supplierCode: string | null;
  mobileNo: string | null;
  netAmount: number;
  returnAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

export interface PaidBillDto {
  sl: number;
  duePaymentId: number;
  receiveDate: string;
  voucherNo: string | null;
  invoiceNo: string | null;
  supplierName: string | null;
  partnerMobile: string | null;
  paidAmount: number;
  isBank: boolean;
  instrumentNo: string | null;
  moneyReceiptNo: string | null;
  remarks: string | null;
  userName: string | null;
  subledgerId: number;
}

export interface DueInvoiceDto {
  sl: number;
  date: string;
  supplierId: number;
  supplierName: string | null;
  invoiceNo: string | null;
  challanNo: string | null;
  type: string | null;
  totalAmount: number;
  netAmount: number;
  returnAmount: number;
  pendingAmount: number;
  creditDays: number;
  expectedPaymentDays: string;
}

export interface PayableGrnDto {
  purchaseOrderCode: string | null;
  purchaseReceiveId: number;
  purchaseReceiveCode: string;
  challanNO: string | null;
  receiveDate: string;
  netAmount: number;
  returnAmount: number;
  paidAmount: number;
  pendingAmount: number;
  supplierId: number;
  supplierName: string | null;
  mobile: string | null;
  address: string | null;
  vatAmount: number;
}

export interface SupplierGrnsDto {
  header: Record<'totalAmount' | 'paidAmount' | 'pendingAmount' | 'returnAmount', number>;
  row: PayableGrnDto[];
}

export interface SupplierDues extends SupplierGrnsDto {
  supplierId: number;
  ledgerBalance: number;
}

export type PaymentLine = PayableGrnDto & Amounts;

export interface BankAccountDto {
  chartOfAccId: number;
  value: number;
  label: string;
  labelWithName: string | null;
}

export interface AccountHeadDto {
  value: number;
  label: string;
  code: string | null;
}

export interface EmployeeDto {
  value: number;
  label: string;
}

export interface PaymentHeads {
  chartOfAccId: number;
  bank?: BankAccountDto;
  adjustment?: LookupItem;
  employee?: LookupItem;
}

export interface PaymentFormValues {
  mode: PaymentMode;
  paymentDate: string;
  branchId?: number;
  cashId?: number;
  bankAccountId?: number;
  paymentType: BankPaymentType;
  instrumentNo?: string;
  instrumentDate?: string | null;
  payeeName?: string;
  adjustingChartOfAccId?: number;
  moneyReceiptNo?: string;
  salesForceId?: number;
  advanceAmount?: number | null;
  additionalChartofAccId?: number;
  additionalAmount?: number | null;
  remarks?: string;
  lines: PaymentLine[];
}

export interface PaymentHeaderDto {
  accountId: number;
  accountName: string;
  businessUnitId: number;
  businessUnitName: string;
  branchId: number;
  paymentDate: string;
  isBank: boolean;
  bankAccountId: number;
  bankAccountNumber: string;
  instrumentNo: string;
  instrumentDate: string | null;
  payeeName: string;
  salesForceId: number;
  salesForceName: string;
  chartofAccId: number;
  remarks: string;
  adjustingChartOfAccId: number;
  adjustingChartOfAccName: string;
  adjustingPartnerId: number;
  advanceAmount: number;
  isClearInvoice: boolean;
  moneyReceiptNo: string;
}

export interface PaymentRowDto {
  paidAmount: number;
  discountAmount: number;
  adjustmentAmount: number;
  vds: number;
  tds: number;
  purchaseReceiveId: number;
  purchaseReceiveCode: string;
}

export interface SupplierPaymentDto {
  header: PaymentHeaderDto & {
    paymentType: string;
    supplierId: number;
    supplierName: string;
    loanAdjustmentId: number;
    additionalChartofAccId: number;
    additionalAmount: number;
  };
  row: PaymentRowDto[];
  strAttachmentlink: string;
}

export interface GrnPaymentDto {
  header: PaymentHeaderDto;
  row: (PaymentRowDto & { supplierId: number; supplierName: string })[];
}

export interface PaymentResultDto {
  message: string | null;
}

export interface DueFilters extends DocumentFilters {
  branchId: string | null;
}

export interface SupplierFilters extends DocumentFilters {
  supplierId: string | null;
}
