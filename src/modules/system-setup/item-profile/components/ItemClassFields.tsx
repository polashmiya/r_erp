import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved, type OptionSource } from '@/kits/lookups';
import { useCategoryOptions } from '@/modules/system-setup/category/api';
import { useDepartmentOptions } from '@/modules/system-setup/department/api';
import { useMinorCategoryOptions } from '@/modules/system-setup/minor-category/api';
import { useSubCategoryOptions } from '@/modules/system-setup/sub-category/api';
import { Field, FieldSection } from '@/shared/ui';
import { useItemTypeOptions } from '../api';
import type { ItemDto, ItemFormValues } from '../types';
import type { ItemFieldsProps } from './ItemBasicFields';

const NO_CHILDREN: Partial<ItemFormValues> = {};
const NO_MINOR = { MinorCategoryId: undefined };
const NO_SUB = { ...NO_MINOR, SubCategoryId: undefined };
const NO_CATEGORY = { ...NO_SUB, CategoryId: undefined };

interface ClassSelectProps {
  name: 'ItemTypeId' | 'DepartmentId' | 'CategoryId' | 'SubCategoryId' | 'MinorCategoryId';
  label: string;
  source: OptionSource;
  row?: ItemDto;
  waitingFor?: string | false;
  cleared?: Partial<ItemFormValues>;
}

function ClassSelect({
  name,
  label,
  source,
  row,
  waitingFor,
  cleared = NO_CHILDREN,
}: ClassSelectProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ItemFormValues>();

  return (
    <Field
      name={name}
      label={label}
      rules={[{ required: !row || !!row[name], message: t('field.required', { label }) }]}
    >
      <OptionSelect
        source={source}
        waitingFor={waitingFor || undefined}
        onChange={() => form.setFieldsValue(cleared)}
      />
    </Field>
  );
}

export function ItemClassFields({ row, saved, locked }: ItemFieldsProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ItemFormValues>();
  const departmentId = Form.useWatch('DepartmentId', form);
  const categoryId = Form.useWatch('CategoryId', form);
  const subCategoryId = Form.useWatch('SubCategoryId', form);
  const types = useItemTypeOptions();
  const departments = useDepartmentOptions();
  const categories = useCategoryOptions(departmentId);
  const subCategories = useSubCategoryOptions(categoryId);
  const minorCategories = useMinorCategoryOptions(subCategoryId);

  return (
    <FieldSection title={t('itemProfile.sectionClass')} columns={2}>
      <ClassSelect
        name="ItemTypeId"
        label={t('itemProfile.type')}
        source={withSaved(types, saved?.ItemTypeId, saved?.ItemTypeName)}
        row={row}
        waitingFor={locked}
      />
      <ClassSelect
        name="DepartmentId"
        label={t('itemProfile.department')}
        source={withSaved(departments, saved?.DepartmentId, saved?.DepartmentName)}
        row={row}
        waitingFor={locked}
        cleared={NO_CATEGORY}
      />
      <ClassSelect
        name="CategoryId"
        label={t('itemProfile.category')}
        source={
          saved?.DepartmentId === departmentId
            ? withSaved(categories, saved?.CategoryId, saved?.CategoryName)
            : categories
        }
        row={row}
        waitingFor={locked ?? (!departmentId && t('itemProfile.departmentFirst'))}
        cleared={NO_SUB}
      />
      <ClassSelect
        name="SubCategoryId"
        label={t('itemProfile.subCategory')}
        source={
          saved?.CategoryId === categoryId
            ? withSaved(subCategories, saved?.SubCategoryId, saved?.SubCategoryName)
            : subCategories
        }
        row={row}
        waitingFor={locked ?? (!categoryId && t('itemProfile.categoryFirst'))}
        cleared={NO_MINOR}
      />
      <ClassSelect
        name="MinorCategoryId"
        label={t('itemProfile.minorCategory')}
        source={
          saved?.SubCategoryId === subCategoryId
            ? withSaved(minorCategories, saved?.MinorCategoryId, saved?.MinorCategoryName)
            : minorCategories
        }
        row={row}
        waitingFor={locked ?? (!subCategoryId && t('itemProfile.subCategoryFirst'))}
      />
    </FieldSection>
  );
}
