import { useCallback, useState } from 'react';

export type ListFilters = Record<string, string | null>;

export const SEARCH_FILTER = 'search';

export interface FilterValues<Filters> {
  search: string;
  filters: Filters;
}

export interface FilterState<Filters extends ListFilters = ListFilters> {
  search: string;
  setSearch: (value: string) => void;
  initial: Filters;
  filters: Filters;
  draft: Filters;
  setFilter: <K extends keyof Filters>(
    key: K,
    value: Filters[K],
    clears?: readonly (keyof Filters)[],
  ) => void;
  pending: string[];
  apply: (patch?: Partial<Filters>) => void;
  discard: () => void;
  reset: (keep?: Partial<Filters>) => void;
  hasActiveFilters: boolean;
}

export function useStagedFilters<Filters extends ListFilters>(
  initial: Filters,
  start: () => FilterValues<Filters> = () => ({ search: '', filters: initial }),
  onApply?: () => void,
) {
  const [applied, setApplied] = useState(start);
  const [draft, setDraft] = useState(applied);

  const commit = useCallback(
    (next: FilterValues<Filters>) => {
      setDraft(next);
      setApplied(next);
      onApply?.();
    },
    [onApply],
  );

  const setSearch = useCallback(
    (search: string) => setDraft((current) => ({ ...current, search })),
    [],
  );

  const setFilter: FilterState<Filters>['setFilter'] = useCallback(
    (key, value, clears = []) =>
      setDraft((current) => ({
        ...current,
        filters: {
          ...current.filters,
          ...Object.fromEntries(clears.map((name) => [name, null])),
          [key]: value,
        },
      })),
    [],
  );

  const pending = [
    ...(draft.search.trim() === applied.search.trim() ? [] : [SEARCH_FILTER]),
    ...Object.keys(initial).filter((key) => draft.filters[key] !== applied.filters[key]),
  ];

  const state: FilterState<Filters> = {
    search: draft.search,
    setSearch,
    initial,
    filters: applied.filters,
    draft: draft.filters,
    setFilter,
    pending,
    apply: (patch) => commit({ ...draft, filters: { ...draft.filters, ...patch } }),
    discard: () => setDraft(({ search }) => ({ ...applied, search })),
    reset: (keep) => commit({ search: '', filters: { ...initial, ...keep } }),
    hasActiveFilters:
      applied.search.trim() !== '' ||
      Object.keys(initial).some((key) => applied.filters[key] !== initial[key]),
  };

  return { state, applied, commit };
}
