import type { ReactNode } from 'react';
import type { FilterState, ListFilters } from '@/shared/hooks/useStagedFilters';

export interface FilterOption {
  value: string;
  label: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
}

export interface FilterOptions {
  options: FilterOption[];
  loading?: boolean;
  error?: ReactNode;
}

type KeyOf<F> = Extract<keyof F, string>;

export interface FilterDef<F> {
  key: KeyOf<F>;
  label: string;
  type?: 'options' | 'date' | 'dateRange' | 'number' | 'numberRange' | 'toggle';
  toKey?: KeyOf<F>;
  options?: FilterOption[];
  useOptions?: (term: string) => FilterOptions;
  savedLabel?: string;
  multiple?: boolean;
  clears?: readonly KeyOf<F>[];
}

export interface FilterPartProps<F extends ListFilters> {
  filter: FilterDef<F>;
  state: FilterState<F>;
}

export const TOGGLE_ON = 'true';
