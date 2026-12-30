import { useTranslation } from 'react-i18next';
import type { ListFilters } from '@/shared/hooks';
import type { FilterDef } from '@/shared/ui';
import {
  useCategoryOptions,
  useDepartmentOptions,
  useMinorCategoryOptions,
  useSubCategoryOptions,
} from './api';
import { toFilterOptions } from './options';

export interface ItemClassFilters extends ListFilters {
  departmentIds: string | null;
  categoryIds: string | null;
  subCategoryIds: string | null;
  minorCategoryIds: string | null;
}

export const NO_ITEM_CLASSES: ItemClassFilters = {
  departmentIds: null,
  categoryIds: null,
  subCategoryIds: null,
  minorCategoryIds: null,
};

const idOf = (value: string | null) => Number(value) || undefined;

export function useItemClassFilters({
  departmentIds,
  categoryIds,
  subCategoryIds,
}: ItemClassFilters) {
  const { t } = useTranslation();
  const departments = useDepartmentOptions();
  const categories = useCategoryOptions(idOf(departmentIds));
  const subCategories = useSubCategoryOptions(idOf(categoryIds));
  const minorCategories = useMinorCategoryOptions(idOf(subCategoryIds));

  const filters: FilterDef<ItemClassFilters>[] = [
    {
      key: 'departmentIds',
      label: t('lookup.department'),
      options: toFilterOptions(departments.data),
      clears: ['categoryIds', 'subCategoryIds', 'minorCategoryIds'],
    },
    {
      key: 'categoryIds',
      label: t('lookup.category'),
      options: toFilterOptions(categories.data),
      clears: ['subCategoryIds', 'minorCategoryIds'],
    },
  ];
  if (categoryIds)
    filters.push({
      key: 'subCategoryIds',
      label: t('lookup.subCategory'),
      options: toFilterOptions(subCategories.data),
      clears: ['minorCategoryIds'],
    });
  if (subCategoryIds)
    filters.push({
      key: 'minorCategoryIds',
      label: t('lookup.minorCategory'),
      options: toFilterOptions(minorCategories.data),
    });
  return filters;
}
