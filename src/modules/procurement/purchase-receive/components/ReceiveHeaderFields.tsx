import { Form, Input, InputNumber } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  DocumentDateField,
  LocationFields,
  SupplierSelect,
  useRequired,
  VAT_MODES,
} from '@/kits/documents';
import { OptionSelect, toItems } from '@/kits/lookups';
import { AppSelect, Field, FieldSection } from '@/shared/ui';
import { usePaymentTypes } from '../api';
import { withDefaultVat } from '../calculation';
import { REFERENCE_MAX } from '../constants';
import type { PurchaseReceiveHeaderDto, ReceiveFormValues, ReceiveLine } from '../types';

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
    form.setFields([
      {
        name: 'Items',
        value: form.getFieldValue('Items').map((line: ReceiveLine) => ({ ...line, Stock: null })),
        errors: form.getFieldError('Items'),
      },
    ]);

  const reference = (name: 'ChallanNo' | 'SupplierInvoiceNo', label: string, needed?: boolean) => (
    <Field name={name} label={t(label)} rules={needed ? required(label, true) : undefined}>
      <Input maxLength={REFERENCE_MAX} />
    </Field>
  );

  return (
    <FieldSection title={t('purchaseReceive.sectionDetails')} columns={4}>
      <Field
        wide
        name="SupplierId"
        label={t('document.supplier')}
        rules={required('document.supplier')}
      >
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
      <DocumentDateField futureDays={1} />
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
        <AppSelect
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
