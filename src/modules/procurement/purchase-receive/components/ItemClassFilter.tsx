import { useTranslation } from 'react-i18next';
import {
  OptionSelect,
  useCategoryOptions,
  useDepartmentOptions,
  useMinorCategoryOptions,
  useSubCategoryOptions,
} from '@/kits/lookups';
import type { ItemClasses } from '../api';

export function ItemClassFilter({
  value,
  onChange,
}: {
  value: ItemClasses;
  onChange: (value: ItemClasses) => void;
}) {
  const { t } = useTranslation();
  const { departmentIds, categoryIds, subCategoryIds, minorCategoryIds } = value;
  const departments = useDepartmentOptions();
  const categories = useCategoryOptions(departmentIds);
  const subCategories = useSubCategoryOptions(categoryIds);
  const minorCategories = useMinorCategoryOptions(subCategoryIds);

  return (
    <div className="erp-table__filters erp-lines__filters">
      <OptionSelect
        source={departments}
        aria-label={t('purchaseReceive.department')}
        placeholder={t('purchaseReceive.department')}
        value={departmentIds}
        onChange={(next) => onChange({ departmentIds: next })}
      />
      <OptionSelect
        source={categories}
        aria-label={t('purchaseReceive.category')}
        placeholder={t('purchaseReceive.category')}
        disabled={!departmentIds}
        value={categoryIds}
        onChange={(next) => onChange({ departmentIds, categoryIds: next })}
      />
      <OptionSelect
        source={subCategories}
        aria-label={t('purchaseReceive.subCategory')}
        placeholder={t('purchaseReceive.subCategory')}
        disabled={!categoryIds}
        value={subCategoryIds}
        onChange={(next) => onChange({ departmentIds, categoryIds, subCategoryIds: next })}
      />
      <OptionSelect
        source={minorCategories}
        aria-label={t('purchaseReceive.minorCategory')}
        placeholder={t('purchaseReceive.minorCategory')}
        disabled={!subCategoryIds}
        value={minorCategoryIds}
        onChange={(next) => onChange({ ...value, minorCategoryIds: next })}
      />
    </div>
  );
}
