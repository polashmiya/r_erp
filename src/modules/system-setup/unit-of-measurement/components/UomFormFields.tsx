import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field, FieldGrid, FieldInput } from '@/shared/ui';
import { uomApi } from '../api';
import { UOM_MAX_LENGTH } from '../constants';
import type { UomDto, UomFormValues } from '../types';

const toUpper = (value: unknown) => (typeof value === 'string' ? value.toUpperCase() : value);

export function UomFormFields({ editing }: { editing?: UomDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<UomFormValues>();
  const code = Form.useWatch('UomCode', form)?.trim();
  const { data } = uomApi.useList();
  const taken = !!code && !!data?.some((row) => row.UomCode.toUpperCase() === code);
  const hint =
    !editing && code ? (taken ? t('uom.codeExists') : t('uom.codeAvailable')) : undefined;
  const required = (label: string) => ({
    required: true,
    whitespace: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldGrid columns={2}>
      <Field
        name="UomCode"
        label={t('uom.fieldCode')}
        rules={[required(t('uom.fieldCode'))]}
        normalize={toUpper}
        help={hint}
        validateStatus={hint ? (taken ? 'warning' : 'success') : undefined}
        extra={editing ? t('uom.codeLocked') : undefined}
      >
        <Input
          placeholder={t('uom.codePlaceholder')}
          maxLength={UOM_MAX_LENGTH.code}
          disabled={!!editing}
          autoFocus={!editing}
        />
      </Field>
      <Field name="UomName" label={t('uom.fieldName')} rules={[required(t('uom.fieldName'))]}>
        <Input
          placeholder={t('uom.namePlaceholder')}
          maxLength={UOM_MAX_LENGTH.name}
          autoFocus={!!editing}
        />
      </Field>
      <Field name="UomDescription" label={t('uom.colDescription')} className="erp-field-span-2">
        <FieldInput
          dataType="textarea"
          placeholder={t('uom.descriptionPlaceholder')}
          maxLength={UOM_MAX_LENGTH.description}
        />
      </Field>
      <Field name="IsDecimalAllowed" label={t('uom.decimal')} extra={t('uom.decimalHint')}>
        <FieldInput dataType="boolean" />
      </Field>
    </FieldGrid>
  );
}
