import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import { SUPPLIER_PROFILE_API } from './constants';
import type { ProfileLookupDto, ProfileOption } from './types';

export function useProfileOptions(url: string, params?: object, enabled = true) {
  const bu = useBu();
  return useQuery<ProfileOption[], ApiError>({
    queryKey: unitQueryKey(bu, 'profile-options', url, params),
    queryFn: async ({ signal }) => {
      const rows = await get<ProfileLookupDto[]>(url, { ...unitParams(bu), ...params }, { signal });
      return rows.map(({ Id, Name, Code, Extra }) => ({
        value: Id,
        label: Name.trim(),
        code: Code,
        extra: Extra,
      }));
    },
    enabled,
  });
}

export const usePaymentTypeOptions = () => useProfileOptions(SUPPLIER_PROFILE_API.paymentTypes);

export const useBankOptions = () => useProfileOptions(SUPPLIER_PROFILE_API.banks);

export const useBankBranchOptions = (bankId?: number) =>
  useProfileOptions(SUPPLIER_PROFILE_API.bankBranches, { bankId }, !!bankId);

export const useMobileBankingOptions = () => useProfileOptions(SUPPLIER_PROFILE_API.mobileBanking);
