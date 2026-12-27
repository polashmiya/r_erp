import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent } from '@/kits/lookups';
import { Field, FieldGrid, FieldInput } from '@/shared/ui';
import { supplyTypeOf, useSupplyTypeOptions, vatApi } from '../api';
import { VAT_TRANSACTION_TYPES } from '../constants';
import type { VatFormValues, VatSetupDto } from '../types';

export function VatFormFields({ editing }: { editing?: VatSetupDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<VatFormValues>();
  const name = Form.useWatch('VatName', form)?.trim().toLowerCase();
  const supplyTypes = useSupplyTypeOptions(Form.useWatch('TransactionType', form));
  const { data } = vatApi.useList();
  const taken =
    !!name &&
    !!data?.some((row) => row.VatID !== editing?.VatID && row.VatName.toLowerCase() === name);
  const required = (label: string) => ({
    required: true,
    message: t('field.required', { label }),
  });
  const supplyTypeSource = editing
    ? {
        ...supplyTypes,
        data: withCurrent(supplyTypes.data ?? [], {
          value: supplyTypeOf(editing),
          label: editing.SupplyTypeName,
        }),
      }
    : supplyTypes;

  return (
    <FieldGrid columns={2}>
      <Field
        name="VatName"
        label={t('vat.fieldName')}
        rules={[{ ...required(t('vat.fieldName')), whitespace: true }]}
        help={taken ? t('vat.nameExists') : undefined}
        validateStatus={taken ? 'warning' : undefined}
        extra={editing ? t('vat.locked') : undefined}
      >
        <Input placeholder={t('vat.namePlaceholder')} autoFocus />
      </Field>
      <Field
        name="VatPercentage"
        label={t('vat.fieldPercentage')}
        rules={[required(t('vat.fieldPercentage'))]}
      >
        <FieldInput
          dataType="percent"
          placeholder={t('vat.percentagePlaceholder')}
          disabled={!!editing}
        />
      </Field>
      <Field name="TransactionType" label={t('vat.fieldTransactionType')}>
        <FieldInput
          dataType="select"
          widget="radio"
          options={VAT_TRANSACTION_TYPES.map((type) => ({
            value: type,
            label: t(`vat.type${type}`),
          }))}
          disabled={!!editing}
          onChange={() => form.setFieldValue('SupplyTypeId', undefined)}
        />
      </Field>
      <Field
        name="SupplyTypeId"
        label={t('vat.fieldSupplyType')}
        rules={[required(t('vat.fieldSupplyType'))]}
      >
        <OptionSelect source={supplyTypeSource} disabled={!!editing} />
      </Field>
    </FieldGrid>
  );
}
