import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect } from '@/kits/lookups';
import { useCategoryOptions } from '@/modules/system-setup/category/api';
import { useSubCategoryOptions } from '@/modules/system-setup/sub-category/api';
import { Field, FieldGrid } from '@/shared/ui';
import type { MinorCategoryFormValues } from '../types';

export interface MinorCategoryFormFieldsProps {
  currentCategoryId?: number;
  currentSubCategoryId?: number;
}

export function MinorCategoryFormFields({
  currentCategoryId,
  currentSubCategoryId,
}: MinorCategoryFormFieldsProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<MinorCategoryFormValues>();
  const categoryId = Form.useWatch('CategoryID', form);
  const categories = useCategoryOptions(undefined, currentCategoryId);
  const subCategories = useSubCategoryOptions(categoryId, currentSubCategoryId);
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="CategoryID"
        label={t('minorCategory.fieldCategory')}
        rules={[required(t('minorCategory.fieldCategory'))]}
      >
        <OptionSelect
          source={categories}
          onChange={() => form.setFieldValue('SubCategoryID', undefined)}
          autoFocus
        />
      </Field>
      <Field
        name="SubCategoryID"
        label={t('minorCategory.fieldSubCategory')}
        rules={[required(t('minorCategory.fieldSubCategory'))]}
      >
        <OptionSelect
          source={subCategories}
          waitingFor={categoryId ? undefined : t('minorCategory.categoryFirst')}
        />
      </Field>
      <Field
        name="MinorCategoryName"
        label={t('minorCategory.fieldName')}
        rules={[{ ...required(t('minorCategory.fieldName')), whitespace: true }]}
      >
        <Input placeholder={t('minorCategory.namePlaceholder')} />
      </Field>
    </FieldGrid>
  );
}
