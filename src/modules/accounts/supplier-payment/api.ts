import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { createDocumentListFrom, type DocumentListQuery } from '@/kits/documents';
import { toItems, type LookupItem } from '@/kits/lookups';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, getFile, post, put, type ApiError } from '@/shared/api';
import type { ListFilters } from '@/shared/hooks';
import { useBu, type BusinessUnit } from '@/shared/session';
import { CASH_CATEGORY_ID, SUPPLIER_PAYMENT_API } from './constants';
import { toGrnPayment, toSupplierPayment } from './request';
import type {
  AccountHeadDto,
  BankAccountDto,
  DueFilters,
  DueInvoiceDto,
  DueSupplierDto,
  EmployeeDto,
  LandingPageDto,
  PaidBillDto,
  PayableGrnDto,
  PaymentFormValues,
  PaymentHeads,
  PaymentResultDto,
  SupplierDues,
  SupplierFilters,
  SupplierGrnsDto,
} from './types';

const KEY = 'supplier-payment';

function paymentList<Row, Amount extends keyof Row, Filters extends ListFilters>(
  url: string,
  amounts: Amount[],
  toParams: (filters: Filters) => object,
) {
  type Totals = Pick<Row, Amount>;
  const load = async (
    bu: BusinessUnit,
    { filters, page, search, pageSize }: DocumentListQuery<Filters>,
    signal?: AbortSignal,
  ) => {
    const { data, totalCount } = await get<LandingPageDto<Row>>(
      url,
      { ...unitParams(bu), ...toParams(filters), search, pageNo: page, pageSize },
      { signal },
    );
    const Totals = Object.fromEntries(
      amounts.map((key) => [key, data.reduce((sum, row) => sum + Number(row[key]), 0)]),
    ) as Totals;
    return { Items: data, TotalCount: totalCount, Totals };
  };
  return createDocumentListFrom<Row, Totals, Filters>(`${KEY}:${url}`, load);
}

export const dueList = paymentList<
  DueSupplierDto,
  'netAmount' | 'returnAmount' | 'paidAmount' | 'pendingAmount',
  DueFilters
>(
  SUPPLIER_PAYMENT_API.due,
  ['netAmount', 'returnAmount', 'paidAmount', 'pendingAmount'],
  (filters) => filters,
);

export const paidList = paymentList<PaidBillDto, 'paidAmount', SupplierFilters>(
  SUPPLIER_PAYMENT_API.paid,
  ['paidAmount'],
  ({ supplierId, ...dates }) => ({ ...dates, SupplerId: supplierId }),
);

export const invoiceList = paymentList<
  DueInvoiceDto,
  'totalAmount' | 'netAmount' | 'returnAmount' | 'pendingAmount',
  SupplierFilters
>(
  SUPPLIER_PAYMENT_API.invoices,
  ['totalAmount', 'netAmount', 'returnAmount', 'pendingAmount'],
  (filters) => filters,
);

export function useSupplierDues(supplierId: number) {
  const bu = useBu();
  return useQuery<SupplierDues, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'dues', supplierId),
    queryFn: async ({ signal }) => {
      const params = { ...unitParams(bu), supplierId };
      const [grns, ledger] = await Promise.all([
        get<SupplierGrnsDto>(SUPPLIER_PAYMENT_API.supplierGrns, params, { signal }),
        get<{ ledgerBalance: number }>(SUPPLIER_PAYMENT_API.ledgerBalance, params, { signal }),
      ]);
      return { ...grns, ...ledger, supplierId };
    },
    enabled: supplierId > 0,
    gcTime: 0,
  });
}

export interface GrnFilters {
  supplierId?: number;
  GRN: string;
  fromDate: string | null;
  toDate: string | null;
}

export function usePayableGrns(filters: GrnFilters) {
  const bu = useBu();
  return useQuery<PayableGrnDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'grns', filters),
    queryFn: ({ signal }) =>
      get<PayableGrnDto[]>(
        SUPPLIER_PAYMENT_API.payableGrns,
        { ...unitParams(bu), ...filters },
        { signal },
      ),
    placeholderData: keepPreviousData,
    gcTime: 0,
  });
}

function useHeads<Row extends { value: number }>(
  url: string,
  labelOf: (row: Row) => string,
  { params, enabled = true }: { params?: object; enabled?: boolean } = {},
) {
  const bu = useBu();
  const { data, isFetching, isError, error } = useQuery<
    Row[],
    ApiError,
    { rows: Row[]; items: LookupItem[] }
  >({
    queryKey: unitQueryKey(bu, KEY, 'heads', url, params),
    queryFn: ({ signal }) => get<Row[]>(url, { ...unitParams(bu), ...params }, { signal }),
    select: (rows) => ({ rows, items: toItems(rows, (row) => row.value, labelOf) }),
    enabled,
  });
  return { rows: data?.rows, source: { data: data?.items, isFetching, isError, error } };
}

const codeAndName = ({ code, label }: AccountHeadDto) =>
  [code?.trim(), label.trim()].filter(Boolean).join(' · ');

export const useCashHeads = () =>
  useHeads<AccountHeadDto>(SUPPLIER_PAYMENT_API.cashHeads, (row) => row.label.trim(), {
    params: { CategoryId: CASH_CATEGORY_ID },
  });

export const useBankAccounts = () =>
  useHeads<BankAccountDto>(
    SUPPLIER_PAYMENT_API.bankAccounts,
    (row) => row.labelWithName || row.label,
  );

export const useAdjustmentHeads = () =>
  useHeads<AccountHeadDto>(SUPPLIER_PAYMENT_API.adjustmentHeads, (row) => row.label.trim());

export const useDebitHeads = (enabled: boolean) =>
  useHeads<AccountHeadDto>(SUPPLIER_PAYMENT_API.debitHeads, codeAndName, { enabled });

export const useEmployees = (enabled: boolean) =>
  useHeads<EmployeeDto>(SUPPLIER_PAYMENT_API.employees, (row) => row.label, { enabled });

export function useHeadBalance(head: {
  chartOfAccId?: number;
  date?: string | null;
  branchId?: number;
}) {
  const bu = useBu();
  return useQuery<number, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'balance', head),
    queryFn: async ({ signal }) => {
      const { value } = await get<{ value: number }>(
        SUPPLIER_PAYMENT_API.balance,
        { ...unitParams(bu), ...head },
        { signal },
      );
      return value;
    },
    enabled: !!head.chartOfAccId && !!head.date,
  });
}

export interface SavePaymentInput {
  values: PaymentFormValues;
  heads: PaymentHeads;
  dues?: SupplierDues;
}

export const useSavePayment = () =>
  useUnitMutation((bu, { values, heads, dues }: SavePaymentInput) =>
    dues
      ? post<PaymentResultDto>(
          SUPPLIER_PAYMENT_API.paySupplier,
          toSupplierPayment(bu, values, heads, dues),
        )
      : post<PaymentResultDto>(SUPPLIER_PAYMENT_API.payGrns, toGrnPayment(bu, values, heads)),
  );

export const useDeletePayment = () =>
  useUnitMutation((bu, { payment, reason }: { payment: PaidBillDto; reason: string }) =>
    put<PaymentResultDto>(SUPPLIER_PAYMENT_API.remove, {
      accountId: bu.accountId,
      businessUnitId: bu.businessUnitId,
      duePaymentId: payment.duePaymentId,
      code: payment.invoiceNo ?? '',
      deleteReason: reason,
    }),
  );

export function useFetchPaymentPdf() {
  const bu = useBu();
  return (duePaymentId: number) =>
    getFile(SUPPLIER_PAYMENT_API.pdf, { businessUnitId: bu.businessUnitId, id: duePaymentId });
}
