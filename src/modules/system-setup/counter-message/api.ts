import { useQuery } from '@tanstack/react-query';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, http, post, unwrap, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { ALL_BRANCHES, COUNTER_MESSAGE_API } from './constants';
import { branchOf } from './counters';
import type {
  CounterLookupDto,
  CounterMessageDto,
  CounterMessageFormValues,
  CounterMessageListResponse,
  CounterMessageRequestDto,
  CounterMessageStatsDto,
} from './types';

const KEY = 'counter-message';

interface SaveMessageInput extends SaveInput<CounterMessageDto, CounterMessageFormValues> {
  counters: CounterLookupDto[];
}

export function toMessagePage(body: CounterMessageListResponse): Paged<CounterMessageDto> {
  return {
    Items: unwrap<CounterMessageDto[]>(body),
    TotalCount: body.totalCount,
    Page: body.page,
    PageSize: body.pageSize,
    TotalPages: Math.ceil(body.totalCount / body.pageSize),
  };
}

export function toMessageRequest(
  bu: BusinessUnit,
  { row, values, counters }: SaveMessageInput,
): CounterMessageRequestDto {
  const ids = values.scope === 'all' ? [] : values.SelectedCounterIds;
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    BranchID: row?.BranchID === ALL_BRANCHES ? ALL_BRANCHES : branchOf(counters, ids),
    MessageText: values.MessageText.trim(),
    isActive: values.isActive,
    IsAllCounters: values.scope === 'all',
    SelectedCounterIds: ids,
  };
}

export const counterMessageApi = createPagedList<CounterMessageDto>({
  key: KEY,
  list: async (bu, { search, status, page, pageSize, filters }, signal) => {
    const params = { ...unitParams(bu), search, status, page, pageSize, ...filters };
    const { data } = await http.get<CounterMessageListResponse>(COUNTER_MESSAGE_API.list, {
      params,
      signal,
    });
    return toMessagePage(data);
  },
  counts: async (bu) => {
    const stats = await get<CounterMessageStatsDto>(COUNTER_MESSAGE_API.stats, unitParams(bu));
    return {
      all: stats.TotalMessages,
      active: stats.ActiveMessages,
      inactive: stats.InactiveMessages,
    };
  },
  setStatus: (bu, { row, isActive }) =>
    post(COUNTER_MESSAGE_API.toggleStatus, undefined, {
      params: { id: row.MessageID, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(COUNTER_MESSAGE_API.remove, undefined, {
      params: { id: row.MessageID, ...unitParams(bu) },
    }),
});

export const useSaveCounterMessage = () =>
  useUnitMutation((bu, input: SaveMessageInput) =>
    post<CounterMessageDto>(
      input.row ? COUNTER_MESSAGE_API.edit : COUNTER_MESSAGE_API.create,
      toMessageRequest(bu, input),
      input.row && { params: { id: input.row.MessageID } },
    ),
  );

export function useCounterMessage(id: number) {
  const bu = useBu();
  return useQuery<CounterMessageDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<CounterMessageDto>(COUNTER_MESSAGE_API.details, { id, ...unitParams(bu) }, { signal }),
    gcTime: 0,
  });
}

export function useCounters() {
  const bu = useBu();
  return useQuery<CounterLookupDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'counters'),
    queryFn: ({ signal }) =>
      get<CounterLookupDto[]>(COUNTER_MESSAGE_API.counters, unitParams(bu), { signal }),
  });
}
