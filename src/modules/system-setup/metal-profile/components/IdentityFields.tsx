import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { withCurrent } from '@/kits/lookups';
import { AppSelect, Field, FieldSection } from '@/shared/ui';
import { RAW_MATERIAL_ID } from '../constants';
import {
  attributeId,
  attributeItems,
  attributesOf,
  attributeText,
  isOptional,
  isStone,
  PURITY_FIELDS,
  purityOf,
  setsPurity,
} from '../rules';
import type {
  MetalAttributeDto,
  MetalProfileDto,
  MetalProfileFormValues,
  MetalType,
} from '../types';

export function IdentityFields({
  attributes,
  metal,
  mixed,
  row,
}: {
  attributes: MetalAttributeDto[];
  metal: MetalType;
  mixed: boolean;
  row?: MetalProfileDto;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<MetalProfileFormValues>();
  const locked = row?.IdentityLocked;

  const fillPurity = (id: number) => {
    const attribute = attributes.find((item) => item.AttributeId === id);
    const purity = attribute && purityOf(attribute);
    if (!purity) return;
    const replaceAll = mixed || attribute.IsMixed;
    form.setFields(
      PURITY_FIELDS.filter((name) => replaceAll || !form.isFieldTouched(name)).map((name) => ({
        name,
        value: purity[name],
        touched: false,
        errors: [],
      })),
    );
    if (attribute.IsMixed) form.setFieldValue('UseAsItemTypeId', RAW_MATERIAL_ID);
  };

  return (
    <FieldSection
      title={t('metalProfile.sectionIdentity')}
      description={t(
        !locked
          ? 'metalProfile.identityText'
          : isStone(metal)
            ? 'metalProfile.lockedStone'
            : 'metalProfile.lockedMetal',
      )}
      columns={2}
    >
      {attributesOf(metal).map((key) => {
        const label = t(`metalProfile.field${key}`);
        const id = row?.[attributeId(key)];
        return (
          <Field
            key={key}
            name={attributeId(key)}
            label={label}
            rules={
              isOptional(key)
                ? undefined
                : [{ required: true, message: t('field.required', { label }) }]
            }
          >
            <AppSelect
              showSearch={{ optionFilterProp: 'label' }}
              allowClear={isOptional(key)}
              options={withCurrent(
                attributeItems(attributes, metal, key),
                row && id ? { value: id, label: attributeText(row, key) ?? '' } : null,
              )}
              placeholder={t(isOptional(key) ? 'metalProfile.notSpecified' : 'lookup.select')}
              notFoundContent={t('field.noMatches')}
              disabled={locked}
              onChange={setsPurity(key) ? fillPurity : undefined}
            />
          </Field>
        );
      })}
    </FieldSection>
  );
}
