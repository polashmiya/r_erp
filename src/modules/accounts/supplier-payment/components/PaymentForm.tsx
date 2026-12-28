import { App, Form, Input } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { OptionSelect } from '@/kits/lookups';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import {
  AppIcon,
  DescriptionList,
  DetailSection,
  Field,
  FieldSection,
  FormPageLayout,
  MoneyInput,
} from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useAdjustmentHeads, useDebitHeads, useEmployees, useSavePayment } from '../api';
import { clearableOf, ledgerGapOf, linesProblem, mergeLines, remainingOf } from '../calculation';
import { REMARKS_MAX, SUPPLIER_PAYMENT, SUPPLIER_PAYMENT_PAID } from '../constants';
import { newPayment } from '../request';
import type { PaymentFormValues, PaymentLine, SupplierDues } from '../types';
import { PaymentFields } from './PaymentFields';
import { PaymentLines, type PaymentLinesProps } from './PaymentLines';
import { PaymentTotals } from './PaymentTotals';
import { usePayFrom } from './usePayFrom';

export interface PaymentFormProps extends Pick<
  PaymentLinesProps,
  'grns' | 'loading' | 'stale' | 'error'
> {
  dues?: SupplierDues;
  filtersOf: (apply: (lines: PaymentLine[], advance: number) => void) => ReactNode;
}

export function PaymentForm({ dues, filtersOf, ...grnSource }: PaymentFormProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const bu = useBu();
  const access = usePermission(SUPPLIER_PAYMENT);
  const [form] = Form.useForm<PaymentFormValues>();
  const [initial] = useState(newPayment);
  const save = useSavePayment();
  const adjustmentHeads = useAdjustmentHeads();
  const debitHeads = useDebitHeads(!!dues);
  const employees = useEmployees(!!dues);

  const mode = Form.useWatch('mode', form) ?? initial.mode;
  const lines = Form.useWatch('lines', form) ?? initial.lines;
  const paymentDate = Form.useWatch('paymentDate', form) ?? initial.paymentDate;
  const branchId = Form.useWatch('branchId', form);
  const cashId = Form.useWatch('cashId', form);
  const bankAccountId = Form.useWatch('bankAccountId', form);
  const adjustmentId = Form.useWatch('adjustingChartOfAccId', form);
  const advanceAmount = Form.useWatch('advanceAmount', form);
  const additionalAmount = Form.useWatch('additionalAmount', form);
  const payFrom = usePayFrom({ mode, branchId, cashId, bankAccountId, paymentDate });

  const clearable = dues && clearableOf(dues);
  const supplier = dues?.row[0];
  const title = dues
    ? t('supplierPayment.payTitle', { name: supplier?.supplierName })
    : t('supplierPayment.payGrns');

  const requiredError = (label: string) =>
    Promise.reject(new Error(t('field.required', { label: t(label) })));

  const checkLines = (_rule: unknown, value: PaymentLine[]) => {
    const problem = linesProblem(
      value,
      !!form.getFieldValue('adjustingChartOfAccId'),
      form.getFieldValue('mode') === 'clear' ? clearable : undefined,
    );
    if (!problem) return Promise.resolve();
    const amount = 'max' in problem ? formatMoney(problem.max) : undefined;
    return Promise.reject(
      new Error(t(`supplierPayment.problem.${problem.key}`, { ...problem, amount })),
    );
  };

  const checkAdvance = (_rule: unknown, value?: number | null) =>
    value &&
    mergeLines(form.getFieldValue('lines'), dues!.row).some((line) => remainingOf(line) > 0)
      ? Promise.reject(new Error(t('supplierPayment.advanceLast')))
      : Promise.resolve();

  const applySpread = (next: PaymentLine[], advance: number) => {
    const isClear = form.getFieldValue('mode') === 'clear';
    form.setFieldsValue({ lines: next, advanceAmount: isClear ? null : advance || null });
    if (advance)
      void message.info(
        t(isClear ? 'supplierPayment.spreadTooMuch' : 'supplierPayment.spreadAdvance', {
          amount: formatMoney(advance),
        }),
      );
  };

  const submit = async (values: PaymentFormValues) => {
    const heads = {
      chartOfAccId: payFrom.chartOfAccId ?? 0,
      bank: payFrom.bank,
      adjustment: adjustmentHeads.source.data?.find(
        (head) => head.value === values.adjustingChartOfAccId,
      ),
      employee: employees.source.data?.find((person) => person.value === values.salesForceId),
    };
    try {
      await save.mutateAsync({ values, heads, dues });
      void message.success(
        t(values.mode === 'clear' ? 'supplierPayment.clearSaved' : 'supplierPayment.saved'),
      );
      void navigate(values.mode === 'clear' ? SUPPLIER_PAYMENT : SUPPLIER_PAYMENT_PAID, {
        replace: true,
      });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormPageLayout<PaymentFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('document.formSubtitle', { unit: bu.name })}
      backTo={SUPPLIER_PAYMENT}
      cancelTo={SUPPLIER_PAYMENT}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: t('supplierPayment.save'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: !access.create,
        },
      ]}
      sections={[
        ...(dues
          ? [
              {
                key: 'supplier',
                content: (
                  <DetailSection title={t('document.supplier')}>
                    <DescriptionList
                      columns={4}
                      items={[
                        ['mobile', t('document.mobile'), supplier?.mobile],
                        ['net', t('supplierPayment.net'), formatMoney(dues.header.totalAmount)],
                        [
                          'returned',
                          t('supplierPayment.returned'),
                          formatMoney(dues.header.returnAmount),
                        ],
                        ['paid', t('supplierPayment.paid'), formatMoney(dues.header.paidAmount)],
                        ['due', t('supplierPayment.due'), formatMoney(dues.header.pendingAmount)],
                        [
                          'ledger',
                          t('supplierPayment.ledger'),
                          formatMoney(Math.abs(dues.ledgerBalance)),
                        ],
                        [
                          'difference',
                          t('supplierPayment.difference'),
                          formatMoney(ledgerGapOf(dues)),
                        ],
                      ].map(([key, label, value]) => ({ key: key!, label, value }))}
                    />
                  </DetailSection>
                ),
              },
            ]
          : []),
        {
          key: 'payment',
          content: (
            <PaymentFields
              mode={mode}
              payFrom={payFrom}
              adjustmentHeads={adjustmentHeads.source}
              employees={dues && employees.source}
              clearable={clearable}
            />
          ),
        },
        {
          key: 'lines',
          content: (
            <DetailSection
              title={t('supplierPayment.sectionGrns')}
              description={t('supplierPayment.grnsHint')}
            >
              <Form.Item
                name="lines"
                dependencies={['adjustingChartOfAccId', 'mode']}
                rules={[{ validator: checkLines }]}
                validateStatus=""
                className="erp-lines__field"
              >
                <PaymentLines
                  {...grnSource}
                  mode={mode}
                  hasAdjustment={!!adjustmentId}
                  showSupplier={!dues}
                  filters={filtersOf(applySpread)}
                />
              </Form.Item>
            </DetailSection>
          ),
        },
        ...(dues && mode !== 'clear'
          ? [
              {
                key: 'extra',
                content: (
                  <FieldSection
                    title={t('supplierPayment.sectionExtra')}
                    description={t('supplierPayment.extraHint')}
                    columns={3}
                  >
                    <Field
                      name="advanceAmount"
                      label={t('supplierPayment.advance')}
                      dependencies={['lines']}
                      rules={[{ validator: checkAdvance }]}
                    >
                      <MoneyInput compact className="erp-w-full" />
                    </Field>
                    <Field
                      name="additionalChartofAccId"
                      label={t('supplierPayment.additionalHead')}
                      dependencies={['additionalAmount']}
                      rules={[
                        {
                          validator: (_rule, value?: number) =>
                            !value && form.getFieldValue('additionalAmount')
                              ? requiredError('supplierPayment.additionalHead')
                              : Promise.resolve(),
                        },
                      ]}
                    >
                      <OptionSelect source={debitHeads.source} />
                    </Field>
                    <Field
                      name="additionalAmount"
                      label={t('supplierPayment.additionalAmount')}
                      dependencies={['additionalChartofAccId']}
                      rules={[
                        {
                          validator: (_rule, value?: number | null) =>
                            !value && form.getFieldValue('additionalChartofAccId')
                              ? requiredError('supplierPayment.additionalAmount')
                              : Promise.resolve(),
                        },
                      ]}
                    >
                      <MoneyInput compact className="erp-w-full" />
                    </Field>
                  </FieldSection>
                ),
              },
            ]
          : []),
        {
          key: 'totals',
          content: (
            <FieldSection title={t('document.sectionTotals')} columns={2}>
              <Field name="remarks" label={t('document.remarks')}>
                <Input.TextArea maxLength={REMARKS_MAX} autoSize={{ minRows: 4 }} />
              </Field>
              <PaymentTotals
                values={{ mode, lines, advanceAmount, additionalAmount }}
                payFrom={payFrom}
              />
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
