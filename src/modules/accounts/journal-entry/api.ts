import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createDocumentListFrom,
  type DocumentListQuery,
  type SearchOptions,
} from '@/kits/documents';
import { toItems, type LookupItem, type OptionSource } from '@/kits/lookups';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import type { VoucherDto } from '@/kits/vouchers';
import { get, post, put, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { BANK_ACCOUNT_API } from '../bank-account/constants';
import type { BankAccountDto } from '../bank-account/types';
import {
  BANK_ACCOUNT_MAX,
  CASH_CATEGORY_ID,
  CASH_CLASS_ID,
  JOURNAL_API,
  VOUCHER,
} from './constants';
import { hasSides, partnerTypeOf } from './lines';
import { toTemplateRequest, toVoucherRequest } from './request';
import type {
  ApproveJournalVoucherDto,
  JournalAccessDto,
  JournalFilters,
  JournalOptionDto,
  JournalRowDto,
  VoucherFormValues,
  VoucherTemplateDto,
  VoucherType,
} from './types';

const KEY = 'journal';

const fetchAccess = (signal?: AbortSignal) =>
  get<JournalAccessDto>(JOURNAL_API.access, undefined, { signal });

const ownOnly = async (signal?: AbortSignal) => ({
  createdById: (await fetchAccess(signal)).UserId,
});

const journalList = (
  key: string,
  url: string,
  paramsOf: (signal?: AbortSignal) => object | Promise<object>,
) =>
  createDocumentListFrom<JournalRowDto, null, JournalFilters>(
    `${KEY}:${key}`,
    async (
      bu: BusinessUnit,
      { filters, search, page, pageSize }: DocumentListQuery<JournalFilters>,
      signal,
    ) => {
      const params = { ...unitParams(bu), ...filters, search, pageNo: page, pageSize };
      const { Items, TotalCount } = await get<Paged<JournalRowDto>>(
        url,
        { ...params, ...(await paramsOf(signal)) },
        { signal },
      );
      return { Items, TotalCount, Totals: null };
    },
  );

export const postedList = journalList('posted', JOURNAL_API.posted, ownOnly);
export const pendingList = journalList('pending', JOURNAL_API.pending, ownOnly);
export const approvalList = journalList('approval', JOURNAL_API.pending, () => ({
  status: 'Pending',
}));

export function useIsMasterUser() {
  const bu = useBu();
  const access = useQuery<JournalAccessDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'access'),
    queryFn: ({ signal }) => fetchAccess(signal),
  });
  return !!access.data?.IsMasterUser;
}

function useOptionRows(url: string, params?: object, enabled = true) {
  const bu = useBu();
  return useQuery<JournalOptionDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, url, params),
    queryFn: ({ signal }) =>
      get<JournalOptionDto[]>(url, { ...unitParams(bu), ...params }, { signal }),
    enabled,
  });
}

export const withCode = ({ Code, Label }: Pick<JournalOptionDto, 'Code' | 'Label'>) =>
  [Code, Label].filter(Boolean).join(' · ');

function toSource<Row>(
  query: { data?: Row[] } & Omit<OptionSource, 'data'>,
  items: (rows: Row[]) => LookupItem[],
): OptionSource {
  const { data, isFetching, isError, error } = query;
  return { data: data && items(data), isFetching, isError, error };
}

const toOptions = (rows: JournalOptionDto[]) => toItems(rows, (row) => row.Value, withCode);

export const useCashAccounts = (enabled: boolean) =>
  toSource(
    useOptionRows(JOURNAL_API.heads, { chartOfAccCategoryId: CASH_CATEGORY_ID }, enabled),
    toOptions,
  );

export const useHeadCategories = () => toSource(useOptionRows(JOURNAL_API.categories), toOptions);

export const useTemplates = (type: VoucherType) =>
  toSource(useOptionRows(JOURNAL_API.templates, { voucherTypeId: type }), toOptions);

export function useBankAccounts(enabled: boolean) {
  const bu = useBu();
  return useQuery<BankAccountDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'bank-accounts'),
    queryFn: async ({ signal }) => {
      const params = { status: 'active', page: 1, pageSize: BANK_ACCOUNT_MAX };
      const { Items } = await get<Paged<BankAccountDto>>(
        BANK_ACCOUNT_API.list,
        { ...unitParams(bu), ...params },
        { signal },
      );
      return Items;
    },
    enabled,
  });
}

export function useOptionSearch(url: string, params: object, excludedId?: number) {
  const bu = useBu();
  return (search: string): SearchOptions<JournalOptionDto> => ({
    queryKey: unitQueryKey(bu, KEY, url, params, excludedId, search),
    queryFn: async ({ signal }) => {
      const rows = await get<JournalOptionDto[]>(
        url,
        { ...unitParams(bu), ...params, search },
        { signal },
      );
      return rows.filter((row) => row.Value !== excludedId);
    },
  });
}

export const useHeadSearch = (type: VoucherType, categoryId?: number, excludedId?: number) =>
  useOptionSearch(
    JOURNAL_API.heads,
    type === VOUCHER.contra
      ? { chartOfAccClassId: CASH_CLASS_ID }
      : { chartOfAccCategoryId: categoryId },
    excludedId,
  );

export const usePartnerSearch = (chartOfAccId: number) =>
  useOptionSearch(JOURNAL_API.partners, { partnerTypeCode: partnerTypeOf(chartOfAccId) });

export interface HeadBalance {
  chartofAccId?: number;
  branchId?: number;
  transactionDate?: string;
}

export function useHeadBalance(head: HeadBalance) {
  const bu = useBu();
  return useQuery<number, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'balance', head),
    queryFn: ({ signal }) =>
      get<number>(JOURNAL_API.balance, { ...unitParams(bu), ...head }, { signal }),
    enabled: !!head.chartofAccId && !!head.transactionDate,
  });
}

export const useSaveVoucher = () =>
  useUnitMutation((bu, { values, saved }: { values: VoucherFormValues; saved?: VoucherDto }) => {
    const body = toVoucherRequest(bu, values, saved);
    const sides = hasSides(values.VoucherTypeId);
    return saved
      ? put<VoucherDto>(sides ? JOURNAL_API.editAdjustment : JOURNAL_API.editCashBank, body)
      : post<VoucherDto>(sides ? JOURNAL_API.createAdjustment : JOURNAL_API.createCashBank, body);
  });

interface TemplateInput {
  name: string;
  values: VoucherFormValues;
}

export const useCreateTemplateAndVoucher = () =>
  useUnitMutation((bu, { name, values }: TemplateInput) =>
    post<{ Voucher: VoucherDto }>(
      JOURNAL_API.createTemplateAndVoucher,
      toTemplateRequest(bu, values, name),
    ),
  );

export const useSaveTemplate = () =>
  useUnitMutation((bu, { name, values, id }: TemplateInput & { id?: number }) => {
    const body = toTemplateRequest(bu, values, name, id);
    return id
      ? put<VoucherTemplateDto>(JOURNAL_API.updateTemplate, body)
      : post<VoucherTemplateDto>(JOURNAL_API.createTemplate, body);
  });

const unitBody = (bu: BusinessUnit) => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
});

export const useDeleteTemplate = () =>
  useUnitMutation((bu, TemplateId: number) =>
    put<unknown>(JOURNAL_API.deleteTemplate, { ...unitBody(bu), TemplateId }),
  );

export function useFetchTemplate() {
  const bu = useBu();
  return (id: number) => get<VoucherTemplateDto>(JOURNAL_API.template, { id, ...unitParams(bu) });
}

interface PostedInput {
  SubLedgerHeaderId: number;
  Remarks: string;
}

export const useChangePostedDate = () =>
  useUnitMutation((bu, input: PostedInput & { NewTransactionDate: string }) =>
    put<unknown>(JOURNAL_API.changeDate, { ...unitBody(bu), ...input }),
  );

export const useDeletePosted = () =>
  useUnitMutation((bu, input: PostedInput) =>
    put<unknown>(JOURNAL_API.deletePosted, { ...unitBody(bu), ...input }),
  );

export function useProcessVouchers() {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<unknown, ApiError, ApproveJournalVoucherDto[]>({
    mutationFn: (vouchers) => put(JOURNAL_API.process, vouchers),
    onSettled: () => client.invalidateQueries({ queryKey: unitQueryKey(bu) }),
  });
}
