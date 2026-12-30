import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, useOnlyOption, withSaved, type OptionSource } from '@/kits/lookups';
import { Field, FieldSection } from '@/shared/ui';
import { useDesignCategories, useDesignMinorCategories, useDesignSubCategories } from '../api';
import type { DesignDto, DesignFormValues } from '../types';

const NO_MINOR = { ItemMinorCategoryId: undefined };
const NO_SUB = { ...NO_MINOR, ItemSubCategoryId: undefined };

function ClassSelect({
  name,
  label,
  source,
  waitingFor,
  cleared = {},
}: {
  name: 'ItemCategoryId' | 'ItemSubCategoryId' | 'ItemMinorCategoryId';
  label: string;
  source: OptionSource;
  waitingFor?: string | false;
  cleared?: Partial<DesignFormValues>;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<DesignFormValues>();
  useOnlyOption(name, source.data);

  return (
    <Field
      name={name}
      label={label}
      rules={[{ required: true, message: t('field.required', { label }) }]}
    >
      <OptionSelect
        source={source}
        waitingFor={waitingFor || undefined}
        onChange={() => form.setFieldsValue(cleared)}
      />
    </Field>
  );
}

export function DesignClassFields({ saved }: { saved?: DesignDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<DesignFormValues>();
  const categoryId = Form.useWatch('ItemCategoryId', form);
  const subCategoryId = Form.useWatch('ItemSubCategoryId', form);
  const categories = useDesignCategories();
  const subCategories = useDesignSubCategories(categoryId);
  const minorCategories = useDesignMinorCategories(subCategoryId);

  return (
    <FieldSection title={t('catalogDesign.sectionClass')} columns={3}>
      <ClassSelect
        name="ItemCategoryId"
        label={t('catalogDesign.category')}
        source={withSaved(categories, saved?.ItemCategoryId, saved?.ItemCategoryName)}
        cleared={NO_SUB}
      />
      <ClassSelect
        name="ItemSubCategoryId"
        label={t('catalogDesign.subCategory')}
        source={
          saved?.ItemCategoryId === categoryId
            ? withSaved(subCategories, saved?.ItemSubCategoryId, saved?.ItemSubCategoryName)
            : subCategories
        }
        waitingFor={!categoryId && t('catalogDesign.categoryFirst')}
        cleared={NO_MINOR}
      />
      <ClassSelect
        name="ItemMinorCategoryId"
        label={t('catalogDesign.minorCategory')}
        source={
          saved?.ItemSubCategoryId === subCategoryId
            ? withSaved(minorCategories, saved?.ItemMinorCategoryId, saved?.ItemMinorCategoryName)
            : minorCategories
        }
        waitingFor={!subCategoryId && t('catalogDesign.subCategoryFirst')}
      />
    </FieldSection>
  );
}
