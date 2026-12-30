import { useCallback, useEffect, useMemo, useState, type Key } from 'react';
import { useNavigation, useSearchParams } from 'react-router';
import { useStagedFilters, type FilterValues, type ListFilters } from './useStagedFilters';

export type SortOrder = 'asc' | 'desc';

export interface ListSort<F extends string = string> {
  field: F;
  order: SortOrder;
}

export interface ListStateOptions<Filters, View extends string, SortField extends string> {
  filters: Filters;
  view?: View;
  sort?: ListSort<SortField>;
  pageSize?: number;
}

const sortToParam = (sort?: ListSort) =>
  sort ? `${sort.order === 'desc' ? '-' : ''}${sort.field}` : null;

function sortFromParam<F extends string>(value: string | null): ListSort<F> | undefined {
  if (!value) return undefined;
  const desc = value.startsWith('-');
  return { field: (desc ? value.slice(1) : value) as F, order: desc ? 'desc' : 'asc' };
}

export function useListState<
  Filters extends ListFilters,
  View extends string = string,
  SortField extends string = string,
>(options: ListStateOptions<Filters, View, SortField>) {
  const [params, setParams] = useSearchParams();
  const leaving = useNavigation().state !== 'idle';
  const [initial] = useState(() => ({ ...options, pageSize: options.pageSize ?? 25 }));
  const valuesFrom = (source: URLSearchParams): FilterValues<Filters> => ({
    search: source.get('q') ?? '',
    filters: Object.fromEntries(
      Object.keys(initial.filters).map((key) => [key, source.get(key) ?? initial.filters[key]]),
    ) as Filters,
  });
  const [page, setPage] = useState(() => Number(params.get('page')) || 1);
  const toFirstPage = useCallback(() => setPage(1), []);
  const {
    state: filterState,
    applied,
    commit,
  } = useStagedFilters<Filters>(initial.filters, () => valuesFrom(params), toFirstPage);
  const [view, setViewValue] = useState<View | undefined>(
    () => (params.get('view') as View | null) ?? initial.view,
  );
  const [sort, setSortValue] = useState<ListSort<SortField> | undefined>(
    () => sortFromParam<SortField>(params.get('sort')) ?? initial.sort,
  );
  const [pageSize, setPageSize] = useState(() => Number(params.get('size')) || initial.pageSize);
  const [selected, setSelected] = useState<Key[]>([]);
  const { filters } = applied;
  const search = applied.search.trim();

  useEffect(() => {
    if (leaving) return;
    const next = new URLSearchParams();
    const put = (key: string, value: string | number | null | undefined, fallback?: unknown) => {
      if (value != null && value !== '' && value !== fallback) next.set(key, String(value));
    };
    put('q', search);
    for (const [key, value] of Object.entries(filters)) put(key, value, initial.filters[key]);
    put('view', view, initial.view);
    put('sort', sortToParam(sort), sortToParam(initial.sort));
    put('page', page, 1);
    put('size', pageSize, initial.pageSize);
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [search, filters, view, sort, page, pageSize, initial, params, setParams, leaving]);

  const setView = useCallback((value: View) => {
    setViewValue(value);
    setPage(1);
  }, []);

  const setSort = useCallback(
    (value: ListSort<SortField> | undefined) => {
      setSortValue(value ?? initial.sort);
      setPage(1);
    },
    [initial.sort],
  );

  const changePage = useCallback((nextPage: number, nextSize: number) => {
    setPage(nextPage);
    setPageSize(nextSize);
  }, []);

  const load = (query: string) => {
    const source = new URLSearchParams(query);
    commit(valuesFrom(source));
    setViewValue((source.get('view') as View | null) ?? initial.view);
    setSortValue(sortFromParam<SortField>(source.get('sort')) ?? initial.sort);
    setPageSize(Number(source.get('size')) || initial.pageSize);
  };

  const query = useMemo(
    () => ({ search, ...filters, view, sort, page, pageSize }),
    [search, filters, view, sort, page, pageSize],
  );

  return {
    ...filterState,
    view,
    setView,
    sort,
    setSort,
    page,
    pageSize,
    changePage,
    selected,
    setSelected,
    load,
    query,
  };
}

export type ListState<
  Filters extends ListFilters = ListFilters,
  View extends string = string,
  SortField extends string = string,
> = ReturnType<typeof useListState<Filters, View, SortField>>;
