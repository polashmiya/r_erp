import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import type { FilterState, ListFilters } from '@/shared/hooks/useStagedFilters';
import { API_DATE_FORMAT, formatDate } from '@/shared/utils/format';
import type { useDatePresets } from './date-presets';
import type { FilterDef } from './types';

type Presets = ReturnType<typeof useDatePresets>;

export const presetOf = (presets: Presets, from: string | null, to: string | null) =>
  presets.find(
    ({ value: [start, end] }) =>
      start.format(API_DATE_FORMAT) === from && end.format(API_DATE_FORMAT) === to,
  );

function rangeText(t: TFunction, from: string | null, to: string | null) {
  if (from && to) return from === to ? from : t('filter.fromTo', { from, to });
  if (from) return t('filter.since', { from });
  return to && t('filter.until', { to });
}

export const valuesOf = <F extends ListFilters>({ key, multiple }: FilterDef<F>, values: F) => {
  const value = values[key];
  if (!value) return [];
  return multiple ? value.split(',') : [value];
};

export function filterText<F extends ListFilters>(
  t: TFunction,
  presets: Presets,
  filter: FilterDef<F>,
  values: F,
  pickedLabelOf: (value: string) => ReactNode,
) {
  const value = values[filter.key] ?? null;
  const to = (filter.toKey && values[filter.toKey]) ?? null;
  const dateOf = (date: string | null) => date && formatDate(date);
  if (filter.type === 'dateRange')
    return presetOf(presets, value, to)?.label ?? rangeText(t, dateOf(value), dateOf(to));
  if (filter.type === 'numberRange') return rangeText(t, value, to);
  if (!value) return null;
  if (filter.type === 'date') return dateOf(value);
  if (filter.type === 'number') return value;
  const chosen = valuesOf(filter, values);
  if (chosen.length > 1) return t('filter.chosen', { count: chosen.length });
  return (
    filter.options?.find((option) => option.value === chosen[0])?.label ??
    pickedLabelOf(chosen[0]!) ??
    filter.savedLabel ??
    value
  );
}

export const keysOf = <F extends ListFilters>({ key, toKey }: FilterDef<F>) =>
  toKey ? [key, toKey] : [key];

export const isSet = <F extends ListFilters>(filter: FilterDef<F>, state: FilterState<F>) =>
  keysOf(filter).some((key) => state.draft[key] !== state.initial[key]);

export const isPending = <F extends ListFilters>(filter: FilterDef<F>, state: FilterState<F>) =>
  keysOf(filter).some((key) => state.pending.includes(key));

export function clearFilter<F extends ListFilters>(filter: FilterDef<F>, state: FilterState<F>) {
  keysOf(filter).forEach((key) => state.setFilter(key, state.initial[key], filter.clears));
}
