import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import type { VoucherDto, VoucherRef } from './types';

const VOUCHER_API = { details: '/Accounts/GetJournalVoucherById' };

export function useVoucher(voucher?: VoucherRef) {
  const bu = useBu();
  return useQuery<VoucherDto, ApiError>({
    queryKey: unitQueryKey(bu, 'voucher', voucher),
    queryFn: ({ signal }) =>
      get<VoucherDto>(VOUCHER_API.details, { ...voucher, ...unitParams(bu) }, { signal }),
    enabled: !!voucher,
  });
}
