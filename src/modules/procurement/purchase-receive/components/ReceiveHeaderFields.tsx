import { Form, Input, InputNumber, Select } from 'antd';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  OptionSelect,
  toItems,
  useBranchOptions,
  useWarehouseOptions,
  withSaved,
} from '@/kits/lookups';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { usePaymentTypes } from '../api';
import { withDefaultVat } from '../calculation';
import { REFERENCE_MAX, VAT_MODES } from '../constants';
import type { PurchaseReceiveHeaderDto, ReceiveFormValues, VatMode } from '../types';
import { SupplierSelect } from './SupplierSelect';

export function ReceiveHeaderFields({
  saved,
  needsPaymentDays,
}: {
  saved?: PurchaseReceiveHeaderDto;
  needsPaymentDays: boolean;
}) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ReceiveFormValues>();
  const branchId = Form.useWatch('BranchId', form);
  const warehouseId = Form.useWatch('WarehouseId', form);
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const paymentTypes = usePaymentTypes();
  const onlyBranch = branches.data?.length === 1 ? branches.data[0]!.value : undefined;
  const onlyWarehouse = warehouses.data?.length === 1 ? warehouses.data[0]!.value : undefined;

  useEffect(() => {
    if (!branchId && onlyBranch) form.setFieldValue('BranchId', onlyBranch);
  }, [branchId, onlyBranch, form]);

  useEffect(() => {
    if (!warehouseId && onlyWarehouse) form.setFieldValue('WarehouseId', onlyWarehouse);
  }, [warehouseId, onlyWarehouse, form]);

  const required = (label: string) => [
    { required: true, message: t('field.required', { label: t(label) }) },
  ];

  const forgetStock = () =>
    form.setFieldValue(
      'Items',
      form.getFieldValue('Items').map((line: object) => ({ ...line, Stock: null })),
    );

  const reference = (name: 'ChallanNo' | 'SupplierInvoiceNo', label: string, needed?: boolean) => (
    <Field
      name={name}
      label={t(label)}
      rules={
        needed
          ? [
              {
                required: true,
                whitespace: true,
                message: t('field.required', { label: t(label) }),
              },
            ]
          : undefined
      }
    >
      <Input maxLength={REFERENCE_MAX} />
    </Field>
  );

  return (
    <FieldSection title={t('purchaseReceive.sectionDetails')} columns={4}>
      <Field
        name="SupplierId"
        label={t('purchaseReceive.supplier')}
        rules={required('purchaseReceive.supplier')}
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
      <Field
        name="TransactionDate"
        label={t('purchaseReceive.colDate')}
        rules={[
          ...required('purchaseReceive.colDate'),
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
      <Field
        name="BranchId"
        label={t('purchaseReceive.branch')}
        rules={required('purchaseReceive.branch')}
      >
        <OptionSelect
          source={withSaved(branches, saved?.BranchId, saved?.BranchName)}
          onChange={() => {
            form.setFieldValue('WarehouseId', undefined);
            forgetStock();
          }}
        />
      </Field>
      <Field
        name="WarehouseId"
        label={t('purchaseReceive.warehouse')}
        rules={required('purchaseReceive.warehouse')}
      >
        <OptionSelect
          source={
            branchId === saved?.BranchId
              ? withSaved(warehouses, saved?.WarehouseId, saved?.WarehouseName)
              : warehouses
          }
          waitingFor={branchId ? undefined : t('purchaseReceive.branchFirst')}
          onChange={forgetStock}
        />
      </Field>
      {reference('ChallanNo', 'purchaseReceive.challan', true)}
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
      <Field name="VatMode" label={t('purchaseReceive.vatMode')}>
        <Select<VatMode>
          options={VAT_MODES.map((mode) => ({
            value: mode,
            label: t(`purchaseReceive.vatMode_${mode}`),
          }))}
          onChange={(mode) =>
            mode && form.setFieldValue('Items', withDefaultVat(form.getFieldValue('Items')))
          }
        />
      </Field>
    </FieldSection>
  );
}
