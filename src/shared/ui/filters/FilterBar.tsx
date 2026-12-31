import type { InputRef } from 'antd';
import type { ReactNode, Ref } from 'react';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import type { FilterState, ListFilters } from '@/shared/hooks/useStagedFilters';
import { ChipFilters } from './ChipFilters';
import { SheetFilters } from './SheetFilters';
import type { FilterDef } from './types';

export interface FilterBarProps<F extends ListFilters> {
  state: FilterState<F>;
  filters?: FilterDef<F>[];
  search?: { label: string; placeholder: string };
  searchRef?: Ref<InputRef>;
  loading?: boolean;
  tabs?: ReactNode;
  sort?: ReactNode;
  actions?: ReactNode;
  extra?: (close: () => void) => ReactNode;
}

export function FilterBar<F extends ListFilters>(props: FilterBarProps<F>) {
  return useIsPhone() ? <SheetFilters {...props} /> : <ChipFilters {...props} />;
}
