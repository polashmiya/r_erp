import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import type { VoucherDto, VoucherRef } from './types';

const VOUCHER_API = { details: '/Accounts/GetJournalVoucherById' };

const fetchVoucher = (bu: BusinessUnit, voucher?: VoucherRef, signal?: AbortSignal) =>
  get<VoucherDto>(VOUCHER_API.details, { ...voucher, ...unitParams(bu) }, { signal });

export function useVoucher(voucher?: VoucherRef) {
  const bu = useBu();
  return useQuery<VoucherDto, ApiError>({
    queryKey: unitQueryKey(bu, 'voucher', voucher),
    queryFn: ({ signal }) => fetchVoucher(bu, voucher, signal),
    enabled: !!voucher?.id,
    gcTime: 0,
  });
}

export function useFetchVoucher() {
  const bu = useBu();
  return (voucher: VoucherRef) => fetchVoucher(bu, voucher);
}
