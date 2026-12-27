import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError, Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import type {
  SaveApi,
  SaveInput,
  ServerListApi,
  ServerQuery,
  StatusCounts,
  StatusInput,
} from './crud-api';

export interface PagedListConfig<Row> {
  key: string;
  list: (bu: BusinessUnit, query: ServerQuery, signal?: AbortSignal) => Promise<Paged<Row>>;
  counts?: (bu: BusinessUnit) => Promise<StatusCounts>;
  setStatus: (bu: BusinessUnit, input: StatusInput<Row>) => Promise<unknown>;
  remove?: (bu: BusinessUnit, row: Row) => Promise<unknown>;
}

export interface PagedCrudConfig<Row, Values> extends PagedListConfig<Row> {
  save: (bu: BusinessUnit, input: SaveInput<Row, Values>) => Promise<Row>;
}

export const unitQueryKey = (bu: BusinessUnit, ...parts: unknown[]) => [
  bu.accountId,
  bu.businessUnitId,
  ...parts,
];

export const unitParams = (bu: BusinessUnit) => ({
  accountId: bu.accountId,
  businessUnitId: bu.businessUnitId,
});

export function useUnitMutation<Input, Result>(
  run: (bu: BusinessUnit, input: Input) => Promise<Result>,
) {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<Result, ApiError, Input>({
    mutationFn: (input) => run(bu, input),
    onSuccess: () => client.invalidateQueries({ queryKey: unitQueryKey(bu) }),
  });
}

export function createPagedList<Row>(config: PagedListConfig<Row>): ServerListApi<Row> {
  const { key, list, counts, setStatus, remove } = config;

  function useList(query: ServerQuery) {
    const bu = useBu();
    return useQuery<Paged<Row>, ApiError>({
      queryKey: unitQueryKey(bu, key, 'list', query),
      queryFn: ({ signal }) => list(bu, query, signal),
      placeholderData: keepPreviousData,
    });
  }

  function useCounts() {
    const bu = useBu();
    return useQuery<StatusCounts | null, ApiError>({
      queryKey: unitQueryKey(bu, key, 'counts'),
      queryFn: () => counts?.(bu) ?? null,
      enabled: !!counts,
    });
  }

  function useFetchPage() {
    const bu = useBu();
    return (query: ServerQuery) => list(bu, query);
  }

  const useSetStatus = () => useUnitMutation(setStatus);
  const useDelete = remove ? () => useUnitMutation(remove) : () => null;

  return { mode: 'server', useList, useCounts, useFetchPage, useSetStatus, useDelete };
}

export function createPagedCrud<Row, Values>(
  config: PagedCrudConfig<Row, Values>,
): ServerListApi<Row> & SaveApi<Row, Values> {
  return { ...createPagedList(config), useSave: () => useUnitMutation(config.save) };
}
