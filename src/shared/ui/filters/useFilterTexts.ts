import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SEARCH_FILTER, type FilterState, type ListFilters } from '@/shared/hooks/useStagedFilters';
import { useDatePresets } from './date-presets';
import { filterText, isPending } from './filter-text';
import type { FilterDef, FilterOption } from './types';

export function useFilterTexts<F extends ListFilters>(state: FilterState<F>) {
  const { t } = useTranslation();
  const presets = useDatePresets();
  const [picked, setPicked] = useState<Record<string, ReactNode>>({});

  const textOf = (filter: FilterDef<F>) =>
    filterText(t, presets, filter, state.draft, (value) => picked[`${filter.key}:${value}`]);

  const remember = (filter: FilterDef<F>, { value, label }: FilterOption) =>
    setPicked((all) => ({ ...all, [`${filter.key}:${value}`]: label }));

  return { textOf, remember };
}

export function usePendingText<F extends ListFilters>(
  state: FilterState<F>,
  filters: FilterDef<F>[] = [],
) {
  const { t } = useTranslation();
  if (!state.pending.length) return null;
  const names = [
    ...(state.pending.includes(SEARCH_FILTER) ? [t('filter.search')] : []),
    ...filters.filter((filter) => isPending(filter, state)).map((filter) => filter.label),
  ].join(', ');
  return t('filter.changed', { names });
}
