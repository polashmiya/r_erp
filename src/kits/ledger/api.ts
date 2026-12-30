import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import type { Period } from '@/kits/reports';
import { get, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import { LEDGER_API } from './constants';
import { toLedger } from './entries';
import type { LedgerRowDto, LedgerTarget } from './types';

export function usePartyLedger(
  { typeId, id }: LedgerTarget,
  [fromDate, toDate]: Period,
  branchId = 0,
) {
  const bu = useBu();
  const params = { typeId, reffId: id, fromDate, toDate, branchId };
  return useQuery<LedgerRowDto[], ApiError, ReturnType<typeof toLedger>>({
    queryKey: unitQueryKey(bu, 'party-ledger', params),
    queryFn: ({ signal }) =>
      get<LedgerRowDto[]>(LEDGER_API.party, { ...unitParams(bu), ...params }, { signal }),
    select: toLedger,
    placeholderData: keepPreviousData,
  });
}
