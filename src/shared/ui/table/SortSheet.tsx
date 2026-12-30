import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ListSort } from '@/shared/hooks/useListState';
import type { ActionItem } from '@/shared/ui/actions/types';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { ActionSheet } from '@/shared/ui/overlays/ActionSheet';

export interface SortSheetProps<T> {
  columns: TableColumnsType<T>;
  sort?: ListSort;
  onSortChange: (sort: ListSort | undefined) => void;
}

const keyOf = (sort?: ListSort) => (sort ? `${sort.field}:${sort.order}` : 'none');

export function SortSheet<T>({ columns, sort, onSortChange }: SortSheetProps<T>) {
  const { t } = useTranslation();
  const option = (label: string, value?: ListSort): ActionItem => ({
    key: keyOf(value),
    label,
    onClick: () => onSortChange(value),
  });
  const options = columns
    .filter((column) => 'sorter' in column && column.sorter && typeof column.title === 'string')
    .flatMap(({ key, title }) => [
      option(t('table.sortAsc', { column: title }), { field: String(key), order: 'asc' }),
      option(t('table.sortDesc', { column: title }), { field: String(key), order: 'desc' }),
    ]);

  if (!options.length) return null;
  return (
    <ActionSheet
      title={t('table.sortBy')}
      label={t('table.sortBy')}
      icon={<AppIcon name="sort" />}
      current={keyOf(sort)}
      actions={[option(t('table.sortNone')), ...options]}
    />
  );
}
