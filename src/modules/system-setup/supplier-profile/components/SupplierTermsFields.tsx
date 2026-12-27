import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { Field, FieldInput, FieldSection, MoneyInput, NumberStepper } from '@/shared/ui';
import { CREDIT_PAYMENT, MAX_AMOUNT, MAX_CREDIT_DAYS, PROFILE_MAX_LENGTH } from '../constants';
import { usePaymentLabel } from '../labels';
import { usePaymentTypeOptions } from '../lookups';
import type { SupplierDto, SupplierFormValues } from '../types';
import { TextField } from './TextField';

export function SupplierPaymentFields({ row, saved }: { row?: SupplierDto; saved?: SupplierDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<SupplierFormValues>();
  const typeId = Form.useWatch('PaymentTypeId', form);
  const types = usePaymentTypeOptions();
  const paymentLabel = usePaymentLabel();
  const source = {
    ...types,
    data: types.data?.map((option) => ({ ...option, label: paymentLabel(option.label) })),
  };
  const isCredit = (id?: number) =>
    types.data?.find((option) => option.value === id)?.extra === CREDIT_PAYMENT;
  const type = t('supplierProfile.paymentType');
  const days = t('supplierProfile.creditDays');

  const changeType = (id?: number) => {
    if (!isCredit(id)) form.setFieldsValue({ PaymentDays: undefined, CreditLimit: undefined });
  };

  return (
    <FieldSection
      title={t('supplierProfile.sectionPayment')}
      description={t('supplierProfile.paymentText')}
      columns={2}
    >
      <Field
        name="PaymentTypeId"
        label={type}
        rules={[
          { required: !row || !!row.PaymentTypeId, message: t('field.required', { label: type }) },
        ]}
      >
        <OptionSelect
          source={withSaved(
            source,
            saved?.PaymentTypeId,
            saved && paymentLabel(saved.PaymentTypeName),
          )}
          onChange={changeType}
        />
      </Field>
      {isCredit(typeId) && (
        <>
          <Field
            name="PaymentDays"
            label={days}
            rules={[
              { required: true, message: t('field.required', { label: days }) },
              { type: 'number', min: 1, message: t('field.min', { min: 1 }) },
            ]}
          >
            <NumberStepper max={MAX_CREDIT_DAYS} />
          </Field>
          <Field
            name="CreditLimit"
            label={t('party.creditLimit')}
            extra={t('supplierProfile.creditLimitHint')}
          >
            <MoneyInput max={MAX_AMOUNT} />
          </Field>
        </>
      )}
    </FieldSection>
  );
}

export function SupplierTaxFields() {
  const { t } = useTranslation();
  const form = Form.useFormInstance<SupplierFormValues>();
  const anonymous = Form.useWatch('IsAnonymous', form);

  return (
    <FieldSection title={t('party.sectionTax')} columns={2}>
      <Field
        name="IsAnonymous"
        label={t('supplierProfile.isAnonymous')}
        extra={t('supplierProfile.anonymousHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      <Field
        name="IsForeign"
        label={t('supplierProfile.isForeign')}
        extra={t('supplierProfile.foreignHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      {!anonymous && (
        <>
          <TextField name="TinNumber" label={t('party.tin')} max={PROFILE_MAX_LENGTH.taxId} />
          <TextField
            name="BinNumber"
            label={t('party.bin')}
            max={PROFILE_MAX_LENGTH.taxId}
            extra={t('supplierProfile.binHint')}
          />
        </>
      )}
    </FieldSection>
  );
}
