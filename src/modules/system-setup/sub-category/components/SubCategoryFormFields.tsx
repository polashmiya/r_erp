import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent } from '@/kits/lookups';
import { useCategoryOptions } from '@/modules/system-setup/category/api';
import type { CategoryDto } from '@/modules/system-setup/category/types';
import { useDepartmentOptions } from '@/modules/system-setup/department/api';
import { Field, FieldGrid } from '@/shared/ui';
import type { SubCategoryFormValues } from '../types';

export function SubCategoryFormFields({ category }: { category?: CategoryDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<SubCategoryFormValues>();
  const departmentId = Form.useWatch('DepartmentID', form);
  const departments = useDepartmentOptions();
  const categories = useCategoryOptions(departmentId, category?.CategoryID);
  const department = category && { value: category.DepartmentID, label: category.DepartmentName };
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="DepartmentID"
        label={t('subCategory.fieldDepartment')}
        rules={[required(t('subCategory.fieldDepartment'))]}
      >
        <OptionSelect
          source={{ ...departments, data: withCurrent(departments.data, department) }}
          onChange={() => form.setFieldValue('CategoryID', undefined)}
          autoFocus
        />
      </Field>
      <Field
        name="CategoryID"
        label={t('subCategory.fieldCategory')}
        rules={[required(t('subCategory.fieldCategory'))]}
      >
        <OptionSelect
          source={categories}
          waitingFor={departmentId ? undefined : t('subCategory.departmentFirst')}
        />
      </Field>
      <Field
        name="SubCategoryName"
        label={t('subCategory.fieldName')}
        rules={[{ ...required(t('subCategory.fieldName')), whitespace: true }]}
      >
        <Input placeholder={t('subCategory.namePlaceholder')} />
      </Field>
    </FieldGrid>
  );
}
