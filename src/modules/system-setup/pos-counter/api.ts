import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { POS_COUNTER_API } from './constants';
import { toCounterRequest } from './request';
import type {
  AssignableUserDto,
  AssignCounterUsersResultDto,
  CounterMessageOptionDto,
  PosCounterDetailsDto,
  PosCounterFormValues,
  PosCounterLookupDto,
  PosCounterRowDto,
  PosCounterStatsDto,
} from './types';

const KEY = 'pos-counter';

export const counterApi = createPagedList<PosCounterRowDto>({
  key: KEY,
  list: (bu, { search, status, page, pageSize, filters }, signal) =>
    get<Paged<PosCounterRowDto>>(
      POS_COUNTER_API.list,
      { ...unitParams(bu), search, status, page, pageSize, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<PosCounterStatsDto>(POS_COUNTER_API.stats, unitParams(bu));
    return {
      all: stats.TotalCounters,
      active: stats.ActiveCounters,
      inactive: stats.InactiveCounters,
    };
  },
  setStatus: (bu, { row, isActive }) =>
    post(POS_COUNTER_API.toggleStatus, undefined, {
      params: { id: row.CounterID, ...unitParams(bu), isActive },
    }),
});

export const useSaveCounter = () =>
  useUnitMutation((bu, { row, values }: SaveInput<PosCounterDetailsDto, PosCounterFormValues>) =>
    post<PosCounterDetailsDto>(
      row ? POS_COUNTER_API.edit : POS_COUNTER_API.create,
      toCounterRequest(bu, values),
      row && { params: { id: row.CounterID } },
    ),
  );

export const useAssignCounterUsers = () =>
  useUnitMutation((bu, { counterId, userIds }: { counterId: number; userIds: number[] }) =>
    post<AssignCounterUsersResultDto>(POS_COUNTER_API.assignUsers, {
      AccountID: bu.accountId,
      BusinessUnitID: bu.businessUnitId,
      CounterID: counterId,
      UserIds: userIds,
    }),
  );

const getCounter = (bu: BusinessUnit, id: number, signal?: AbortSignal) =>
  get<PosCounterDetailsDto>(POS_COUNTER_API.details, { id, ...unitParams(bu) }, { signal });

export function useCounter(id: number) {
  const bu = useBu();
  return useQuery<PosCounterDetailsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => getCounter(bu, id, signal),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useLoadCounter() {
  const bu = useBu();
  return (id: number) => getCounter(bu, id);
}

export function useNextCounterCode(enabled: boolean) {
  const bu = useBu();
  return useQuery<string, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'next-code'),
    queryFn: ({ signal }) =>
      get<string>(POS_COUNTER_API.nextCode, { accountId: bu.accountId }, { signal }),
    enabled,
  });
}

export function useCounterOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'options'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<PosCounterLookupDto[]>(POS_COUNTER_API.options, unitParams(bu), { signal }),
        (row) => row.CounterID,
        (row) => `${row.CounterCode} · ${row.CounterName}`,
      ),
  });
}

export function useCounterMessages() {
  const bu = useBu();
  return useQuery<CounterMessageOptionDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'messages'),
    queryFn: ({ signal }) =>
      get<CounterMessageOptionDto[]>(POS_COUNTER_API.messages, unitParams(bu), { signal }),
  });
}

export function useAssignableUsers() {
  const bu = useBu();
  return useQuery<AssignableUserDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'assignable-users'),
    queryFn: ({ signal }) =>
      get<AssignableUserDto[]>(POS_COUNTER_API.assignableUsers, unitParams(bu), { signal }),
  });
}
