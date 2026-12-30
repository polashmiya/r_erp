import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
  type ServerQuery,
} from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { BANK_ACCOUNT_API } from './constants';
import { toBankAccountForm, toBankAccountRequest, toBranchRequest, withCode } from './request';
import type {
  AccountsLookupDto,
  AccountsOption,
  BankAccountDetailDto,
  BankAccountDto,
  BankAccountFormValues,
  BankBranchFormValues,
  StatementPeriod,
} from './types';

const KEY = 'bank-account';

const listBankAccounts = (
  bu: BusinessUnit,
  { filters, ...query }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<BankAccountDto>>(
    BANK_ACCOUNT_API.list,
    { ...unitParams(bu), ...query, ...filters },
    { signal },
  );

const saveBankAccount = (
  bu: BusinessUnit,
  { row, values }: SaveInput<BankAccountDto, BankAccountFormValues>,
) =>
  post<BankAccountDto>(
    row ? BANK_ACCOUNT_API.edit : BANK_ACCOUNT_API.create,
    toBankAccountRequest(bu, values, row),
    row && { params: { id: row.BankAccountId } },
  );

export const bankAccountApi = createPagedList<BankAccountDto>({
  key: KEY,
  list: listBankAccounts,
  counts: async (bu) => {
    const count = async (status?: 'active') => {
      const query = { search: '', status, page: 1, pageSize: 1, filters: {} };
      return (await listBankAccounts(bu, query)).TotalCount;
    };
    const [all, active] = await Promise.all([count(), count('active')]);
    return { all, active, inactive: all - active };
  },
  setStatus: (bu, { row, isActive }) =>
    saveBankAccount(bu, { row, values: { ...toBankAccountForm(row), IsActive: isActive } }),
});

export const useSaveBankAccount = () => useUnitMutation(saveBankAccount);

export const useCreateBankBranch = () =>
  useUnitMutation((_bu, { bankId, values }: { bankId: number; values: BankBranchFormValues }) =>
    post<AccountsLookupDto>(BANK_ACCOUNT_API.createBranch, toBranchRequest(bankId, values)),
  );

export function useBankAccount(id: number) {
  const bu = useBu();
  return useQuery<BankAccountDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<BankAccountDto>(BANK_ACCOUNT_API.byId, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useStatement(id: number, { from, to }: StatementPeriod) {
  const bu = useBu();
  return useQuery<BankAccountDetailDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'statement', id, from, to),
    queryFn: ({ signal }) =>
      get<BankAccountDetailDto>(
        BANK_ACCOUNT_API.statement,
        { id, ...unitParams(bu), fromDate: from, toDate: to },
        { signal },
      ),
    enabled: id > 0,
    placeholderData: keepPreviousData,
  });
}

function useAccountsLookup(
  url: string,
  params?: object,
  enabled = true,
  label: (row: AccountsLookupDto) => string = (row) => row.Name,
) {
  const bu = useBu();
  return useQuery<AccountsOption[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, url, params),
    queryFn: async ({ signal }) =>
      (await get<AccountsLookupDto[]>(url, params, { signal })).map((row) => ({
        value: row.Id,
        label: label(row),
        code: row.Code,
      })),
    enabled,
  });
}

export const useBanks = () => useAccountsLookup(BANK_ACCOUNT_API.banks);

export const useBankBranches = (bankId?: number) =>
  useAccountsLookup(BANK_ACCOUNT_API.branches, { bankId }, !!bankId);

export const useBankAccountTypes = () => useAccountsLookup(BANK_ACCOUNT_API.types);

export const useLedgers = (search: string) =>
  useAccountsLookup(
    BANK_ACCOUNT_API.ledgers,
    { accountId: useBu().accountId, search },
    true,
    withCode,
  );
