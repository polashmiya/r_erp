import { Form, InputNumber } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { MAX_AMOUNT } from '@/modules/system-setup/supplier-profile/constants';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { useUnitOptions } from '../api';
import type { ItemFormValues } from '../types';
import type { ItemFieldsProps } from './ItemBasicFields';

export function ItemUnitFields({ row, saved, locked }: ItemFieldsProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ItemFormValues>();
  const unitId = Form.useWatch('UomId', form);
  const altUnitId = Form.useWatch('AltUomId', form);
  const units = useUnitOptions();
  const mainUnits = withSaved(units, saved?.UomId, saved?.UomName);
  const altUnits = withSaved(units, saved?.AltUomId, saved?.AltUomName);
  const unit = t('itemProfile.unit');
  const altUnit = altUnits.data?.find((option) => option.value === altUnitId)?.label;
  const quantity = t('itemProfile.altQuantity', { unit: altUnit ?? '' });

  const differs = {
    validator: (_rule: unknown, value?: number) =>
      value && value === form.getFieldValue('UomId')
        ? Promise.reject(new Error(t('itemProfile.altUnitSame')))
        : Promise.resolve(),
  };

  return (
    <FieldSection title={t('itemProfile.sectionUnit')} columns={2}>
      <Field
        name="UomId"
        label={unit}
        rules={[{ required: !row || !!row.UomId, message: t('field.required', { label: unit }) }]}
      >
        <OptionSelect source={mainUnits} waitingFor={locked} />
      </Field>
      <Field
        name="allowDecimal"
        label={t('itemProfile.allowDecimal')}
        extra={t('itemProfile.allowDecimalHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      <Field
        name="AltUomId"
        label={t('itemProfile.altUnit')}
        dependencies={['UomId']}
        rules={[differs]}
      >
        <OptionSelect source={altUnits} waitingFor={locked} />
      </Field>
      {!!altUnitId && (
        <Field
          name="AltUomConversionQty"
          label={quantity}
          rules={[
            { required: true, message: t('field.required', { label: quantity }) },
            {
              validator: (_rule, value?: number | null) =>
                value === 0
                  ? Promise.reject(new Error(t('itemProfile.altQuantityZero')))
                  : Promise.resolve(),
            },
          ]}
        >
          <InputNumber<number>
            className="erp-w-full"
            min={0}
            max={MAX_AMOUNT}
            controls={false}
            disabled={!!locked}
            suffix={mainUnits.data?.find((option) => option.value === unitId)?.label}
          />
        </Field>
      )}
    </FieldSection>
  );
}
