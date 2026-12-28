import { Form, Input, InputNumber, Select } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  LocationFields,
  SupplierSelect,
  useRequired,
  VAT_MODES,
  type VatMode,
} from '@/kits/documents';
import { OptionSelect, toItems } from '@/kits/lookups';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { usePaymentTypes } from '../api';
import { withDefaultVat } from '../calculation';
import { REFERENCE_MAX } from '../constants';
import type { PurchaseReceiveHeaderDto, ReceiveFormValues } from '../types';

export function ReceiveHeaderFields({
  saved,
  needsPaymentDays,
}: {
  saved?: PurchaseReceiveHeaderDto;
  needsPaymentDays: boolean;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ReceiveFormValues>();
  const required = useRequired();
  const paymentTypes = usePaymentTypes();
  const forgetStock = () =>
    form.setFieldValue(
      'Items',
      form.getFieldValue('Items').map((line: object) => ({ ...line, Stock: null })),
    );

  const reference = (name: 'ChallanNo' | 'SupplierInvoiceNo', label: string, needed?: boolean) => (
    <Field name={name} label={t(label)} rules={needed ? required(label, true) : undefined}>
      <Input maxLength={REFERENCE_MAX} />
    </Field>
  );

  return (
    <FieldSection title={t('purchaseReceive.sectionDetails')} columns={4}>
      <Field name="SupplierId" label={t('document.supplier')} rules={required('document.supplier')}>
        <SupplierSelect
          savedName={saved?.SupplierName}
          onPick={(supplier) =>
            form.setFieldsValue({
              PaymentTypeId: supplier?.PaymentTypeId ?? undefined,
              PaymentDays: supplier?.PaymentDays || null,
            })
          }
        />
      </Field>
      <Field
        name="TransactionDate"
        label={t('document.date')}
        rules={[
          ...required('document.date'),
          {
            validator: (_rule, value?: string) =>
              value && dayjs(value).isAfter(dayjs().add(1, 'day'), 'day')
                ? Promise.reject(new Error(t('purchaseReceive.futureDate')))
                : Promise.resolve(),
          },
        ]}
      >
        <FieldInput dataType="date" />
      </Field>
      <LocationFields saved={saved} onChange={forgetStock} />
      {reference('ChallanNo', 'document.challan', true)}
      {reference('SupplierInvoiceNo', 'purchaseReceive.supplierInvoice')}
      <Field
        name="PaymentTypeId"
        label={t('purchaseReceive.paymentType')}
        rules={required('purchaseReceive.paymentType')}
      >
        <OptionSelect
          source={{
            ...paymentTypes,
            data:
              paymentTypes.data &&
              toItems(
                paymentTypes.data,
                (row) => row.PaymentTypeId,
                (row) => row.PaymentTypeName,
              ),
          }}
        />
      </Field>
      {needsPaymentDays && (
        <Field
          name="PaymentDays"
          label={t('purchaseReceive.paymentDays')}
          rules={required('purchaseReceive.paymentDays')}
        >
          <InputNumber<number> min={1} precision={0} controls={false} className="erp-w-full" />
        </Field>
      )}
      <Field name="VatMode" label={t('document.vatMode')}>
        <Select<VatMode>
          options={VAT_MODES.map((mode) => ({
            value: mode,
            label: t(`document.vatMode_${mode}`),
          }))}
          onChange={(mode) =>
            mode && form.setFieldValue('Items', withDefaultVat(form.getFieldValue('Items')))
          }
        />
      </Field>
    </FieldSection>
  );
}
