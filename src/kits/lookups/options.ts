import type { LookupItem, OptionSource } from './OptionSelect';

export const toItems = <Row>(
  rows: Row[],
  value: (row: Row) => number,
  label: (row: Row) => string,
): LookupItem[] => rows.map((row) => ({ value: value(row), label: label(row) }));

export const withCurrent = (
  items: LookupItem[] | undefined,
  current?: LookupItem | null,
): LookupItem[] | undefined =>
  !items || !current || items.some((item) => item.value === current.value)
    ? items
    : [current, ...items];

export const withSaved = (source: OptionSource, value?: number | null, label?: string | null) =>
  value
    ? { ...source, data: withCurrent(source.data ?? [], { value, label: label ?? '' }) }
    : source;

export const toFilterOptions = (items: LookupItem[] = []) =>
  items.map((item) => ({ value: String(item.value), label: item.label }));
