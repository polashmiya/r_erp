import { useQuery } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { toItems, type LookupItem } from '@/kits/lookups';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, getFile, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { WALLET_API } from './constants';
import { toWalletRequest } from './request';
import type {
  WalletBankAccountDto,
  WalletBranchDto,
  WalletDto,
  WalletFormValues,
  WalletListDto,
  WalletStatsDto,
  WalletTypeDto,
  WalletUserDto,
} from './types';

const KEY = 'wallet';

export const walletApi = createPagedList<WalletListDto>({
  key: KEY,
  list: (bu, { search, status, page, pageSize, filters }, signal) =>
    get<Paged<WalletListDto>>(
      WALLET_API.list,
      { ...unitParams(bu), search, status, page, pageSize, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<WalletStatsDto>(WALLET_API.stats, unitParams(bu));
    return { all: stats.Total, active: stats.Active, inactive: stats.Inactive };
  },
  setStatus: (bu, { row, isActive }) =>
    post(WALLET_API.toggleStatus, undefined, {
      params: { id: row.WalletId, ...unitParams(bu), isActive },
    }),
});

export const useSaveWallet = () =>
  useUnitMutation((bu, { row, values }: SaveInput<WalletDto, WalletFormValues>) =>
    post<WalletDto>(
      row ? WALLET_API.edit : WALLET_API.create,
      toWalletRequest(bu, values),
      row && { params: { id: row.WalletId } },
    ),
  );

export function useWallet(id: number) {
  const bu = useBu();
  return useQuery<WalletDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<WalletDto>(WALLET_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

function useWalletLookup<Row>(
  url: string,
  value: (row: Row) => number,
  label: (row: Row) => string,
) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, url),
    queryFn: async ({ signal }) =>
      toItems(await get<Row[]>(url, unitParams(bu), { signal }), value, label),
  });
}

export const useWalletTypes = () =>
  useWalletLookup<WalletTypeDto>(
    WALLET_API.types,
    (row) => row.WalletTypeId,
    (row) => row.WalletTypeName,
  );

export const useWalletBankAccounts = () =>
  useWalletLookup<WalletBankAccountDto>(
    WALLET_API.bankAccounts,
    (row) => row.BankAccountId,
    (row) => row.DisplayName,
  );

export const branchLabel = (row: WalletBranchDto) => `${row.BranchCode} · ${row.BranchName}`;

export const useWalletBranches = () =>
  useWalletLookup<WalletBranchDto>(WALLET_API.branches, (row) => row.BranchId, branchLabel);

export const useWalletCreators = () =>
  useWalletLookup<WalletUserDto>(
    WALLET_API.creators,
    (row) => row.UserId,
    (row) => row.UserName,
  );

export const useUploadWalletFile = () =>
  useUnitMutation((bu, { walletId, file }: { walletId: number; file: File }) => {
    const body = new FormData();
    body.append('file', file);
    return post(WALLET_API.upload, body, {
      params: { walletId, ...unitParams(bu) },
      timeout: appConfig.uploadTimeout,
    });
  });

export const useRemoveWalletFile = () =>
  useUnitMutation((bu, walletId: number) =>
    post(WALLET_API.removeFile, undefined, { params: { walletId, ...unitParams(bu) } }),
  );

export function useWalletFile() {
  const bu = useBu();
  return (walletId: number) => getFile(WALLET_API.download, { walletId, ...unitParams(bu) });
}
