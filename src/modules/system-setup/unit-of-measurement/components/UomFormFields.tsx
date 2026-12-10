import { Checkbox, Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field } from '@/shared/ui';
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
    <>
      <Field
        name="UomCode"
        label={t('uom.colCode')}
        rules={[required(t('uom.colCode'))]}
        normalize={toUpper}
        help={hint}
        validateStatus={hint ? (taken ? 'warning' : 'success') : undefined}
        extra={editing ? t('uom.codeLocked') : undefined}
      >
        <Input maxLength={UOM_MAX_LENGTH.code} disabled={!!editing} autoFocus={!editing} />
      </Field>
      <Field name="UomName" label={t('uom.colName')} rules={[required(t('uom.colName'))]}>
        <Input maxLength={UOM_MAX_LENGTH.name} autoFocus={!!editing} />
      </Field>
      <Field name="UomDescription" label={t('uom.colDescription')}>
        <Input.TextArea maxLength={UOM_MAX_LENGTH.description} autoSize showCount />
      </Field>
      <Field name="IsDecimalAllowed" valuePropName="checked" extra={t('uom.decimalHint')}>
        <Checkbox>{t('uom.decimal')}</Checkbox>
      </Field>
    </>
  );
}
