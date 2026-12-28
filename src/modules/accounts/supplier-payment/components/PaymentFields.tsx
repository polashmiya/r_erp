import { Form, Input, Segmented, Select } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useRequired } from '@/kits/documents';
import { OptionSelect, useBranchOptions, useOnlyOption, type OptionSource } from '@/kits/lookups';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { paidOut, withoutAdjustment } from '../calculation';
import {
  BANK_PAYMENT_TYPES,
  FUTURE_DAYS,
  INSTRUMENT_MAX,
  MONEY_RECEIPT_MAX,
  PAYEE_MAX,
  PAYMENT_MODES,
} from '../constants';
import type { PaymentFormValues, PaymentMode } from '../types';
import type { PayFrom } from './usePayFrom';

export function PaymentFields({
  mode,
  payFrom,
  adjustmentHeads,
  employees,
  clearable,
}: {
  mode: PaymentMode;
  payFrom: PayFrom;
  adjustmentHeads: OptionSource;
  employees?: OptionSource;
  clearable?: number;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<PaymentFormValues>();
  const branchId = Form.useWatch('branchId', form);
  const paymentType = Form.useWatch('paymentType', form);
  const needsHead = Form.useWatch(
    (values: PaymentFormValues) => !values.adjustingChartOfAccId || paidOut(values) > 0,
    form,
  );
  const branches = useBranchOptions();
  const bySupplier = clearable !== undefined;
  const waitingFor = branchId ? undefined : t('document.branchFirst');
  useOnlyOption('branchId', branches.data);
  useOnlyOption('cashId', payFrom.cashHeads.data);

  const changeMode = (next: PaymentMode) => {
    if (next === 'clear' || mode === 'clear')
      form.setFieldsValue({
        lines: [],
        adjustingChartOfAccId: undefined,
        advanceAmount: null,
        additionalChartofAccId: undefined,
        additionalAmount: null,
      });
  };

  const headField = (label: string) => ({
    label: t(label),
    required: needsHead,
    dependencies: ['lines', 'advanceAmount', 'additionalAmount', 'adjustingChartOfAccId'],
    extra:
      payFrom.balance !== undefined &&
      t('supplierPayment.balanceIs', { amount: formatMoney(payFrom.balance) }),
    rules: [
      {
        validator: (_rule: unknown, value?: number) => {
          const values = form.getFieldsValue(true) as PaymentFormValues;
          const amount = paidOut(values);
          if (!value && (!values.adjustingChartOfAccId || amount > 0))
            return Promise.reject(new Error(t('field.required', { label: t(label) })));
          if (value && payFrom.balance !== undefined && amount > payFrom.balance)
            return Promise.reject(
              new Error(t('supplierPayment.lowBalance', { amount: formatMoney(payFrom.balance) })),
            );
          return Promise.resolve();
        },
      },
    ],
  });

  return (
    <FieldSection
      title={t('supplierPayment.sectionPayment')}
      description={
        mode === 'clear' && t('supplierPayment.clearHint', { amount: formatMoney(clearable) })
      }
      columns={4}
    >
      <Field name="mode" label={t('supplierPayment.mode')} className="erp-field-span-2">
        <Segmented<PaymentMode>
          block
          options={PAYMENT_MODES.filter((value) => bySupplier || value !== 'clear').map(
            (value) => ({ value, label: t(`supplierPayment.mode_${value}`) }),
          )}
          onChange={changeMode}
        />
      </Field>
      <Field
        name="paymentDate"
        label={t('supplierPayment.paymentDate')}
        rules={[
          ...required('supplierPayment.paymentDate'),
          {
            validator: (_rule, value?: string) =>
              value && dayjs(value).isAfter(dayjs().add(FUTURE_DAYS, 'day'), 'day')
                ? Promise.reject(new Error(t('supplierPayment.futureDate')))
                : Promise.resolve(),
          },
        ]}
      >
        <FieldInput dataType="date" />
      </Field>
      <Field name="branchId" label={t('document.branch')} rules={required('document.branch')}>
        <OptionSelect source={branches} />
      </Field>
      {mode === 'cash' && (
        <Field name="cashId" {...headField('supplierPayment.mode_cash')}>
          <OptionSelect source={payFrom.cashHeads} waitingFor={waitingFor} />
        </Field>
      )}
      {mode === 'bank' && (
        <>
          <Field name="bankAccountId" {...headField('supplierPayment.bankAccount')}>
            <OptionSelect source={payFrom.bankAccounts} waitingFor={waitingFor} />
          </Field>
          {bySupplier && (
            <Field name="paymentType" label={t('supplierPayment.paymentType')}>
              <Select
                options={BANK_PAYMENT_TYPES.map((value) => ({
                  value,
                  label: t(`supplierPayment.paymentType_${value}`),
                }))}
              />
            </Field>
          )}
          <Field
            name="instrumentNo"
            label={t('supplierPayment.instrumentNo')}
            rules={
              !bySupplier || paymentType === 'Cheque'
                ? required('supplierPayment.instrumentNo', true)
                : undefined
            }
          >
            <Input maxLength={INSTRUMENT_MAX} />
          </Field>
          <Field name="instrumentDate" label={t('supplierPayment.instrumentDate')}>
            <FieldInput dataType="date" />
          </Field>
          {!bySupplier && (
            <Field name="payeeName" label={t('supplierPayment.payeeName')}>
              <Input maxLength={PAYEE_MAX} />
            </Field>
          )}
        </>
      )}
      {mode !== 'clear' && (
        <>
          <Field
            name="adjustingChartOfAccId"
            label={t('supplierPayment.adjustmentHead')}
            extra={t('supplierPayment.adjustmentHint')}
          >
            <OptionSelect
              source={adjustmentHeads}
              onChange={(value) =>
                !value &&
                form.setFieldValue('lines', withoutAdjustment(form.getFieldValue('lines')))
              }
            />
          </Field>
          <Field name="moneyReceiptNo" label={t('supplierPayment.moneyReceiptNo')}>
            <Input maxLength={MONEY_RECEIPT_MAX} />
          </Field>
          {employees && (
            <Field name="salesForceId" label={t('supplierPayment.employee')}>
              <OptionSelect source={employees} />
            </Field>
          )}
        </>
      )}
    </FieldSection>
  );
}
