import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent, type LookupItem } from '@/kits/lookups';
import { useDepartmentOptions } from '@/modules/system-setup/department/api';
import { Field, FieldGrid } from '@/shared/ui';
import { upperText } from '@/shared/utils';
import { CATEGORY_CODE_LENGTH } from '../constants';

export interface CategoryFormFieldsProps {
  editing: boolean;
  department?: LookupItem;
}

export function CategoryFormFields({ editing, department }: CategoryFormFieldsProps) {
  const { t } = useTranslation();
  const departments = useDepartmentOptions();
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="DepartmentID"
        label={t('category.fieldDepartment')}
        rules={[required(t('category.fieldDepartment'))]}
      >
        <OptionSelect
          source={{ ...departments, data: withCurrent(departments.data, department) }}
          autoFocus
        />
      </Field>
      <Field
        name="CategoryName"
        label={t('category.fieldName')}
        rules={[{ ...required(t('category.fieldName')), whitespace: true }]}
      >
        <Input placeholder={t('category.namePlaceholder')} />
      </Field>
      <Field
        name="CategoryCode"
        label={t('category.fieldCode')}
        normalize={upperText}
        rules={[{ ...required(t('category.fieldCode')), whitespace: true }]}
        extra={
          editing
            ? t('category.codeLocked')
            : t('category.codeHint', { count: CATEGORY_CODE_LENGTH })
        }
      >
        <Input
          placeholder={t('category.codePlaceholder')}
          maxLength={CATEGORY_CODE_LENGTH}
          disabled={editing}
        />
      </Field>
    </FieldGrid>
  );
}
