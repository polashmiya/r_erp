import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, DetailSection, Field, FieldSection, FormPageLayout } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { useSaveReturn } from '../api';
import {
  firstProblem,
  grnAmounts,
  grnLineProblem,
  grnVatMode,
  isReturned,
  itemAmounts,
  itemLineProblem,
  maxReturnQty,
  sumAmounts,
  type ReturnProblem,
} from '../calculation';
import { PURCHASE_RETURN_LOCATION, REMARKS_MAX, returnViewPath } from '../constants';
import { newReturn, toReturnForm } from '../request';
import type { GrnLine, ItemLine, PurchaseReturnDetailsDto, ReturnFormValues } from '../types';
import { GrnLines } from './GrnLines';
import { ItemLines } from './ItemLines';
import { ReturnHeaderFields } from './ReturnHeaderFields';
import { ReturnTotals } from './ReturnTotals';

export function ReturnForm({
  withGrn,
  details,
}: {
  withGrn: boolean;
  details?: PurchaseReturnDetailsDto;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const required = useRequired();
  const bu = useBu();
  const access = usePermission(PURCHASE_RETURN_LOCATION);
  const [form] = Form.useForm<ReturnFormValues>();
  const [initial] = useState(() => (details ? toReturnForm(details) : newReturn()));
  const [formKey, setFormKey] = useState(0);
  const save = useSaveReturn();
  const header = details?.Header;

  const supplierId = Form.useWatch('SupplierId', form);
  const branchId = Form.useWatch('BranchId', form);
  const warehouseId = Form.useWatch('WarehouseId', form);
  const returnDate = Form.useWatch('TransactionDate', form) ?? null;
  const itemVatMode = Form.useWatch('VatMode', form) ?? initial.VatMode;
  const grnLines = Form.useWatch('GrnLines', form) ?? initial.GrnLines;
  const itemLines = Form.useWatch('ItemLines', form) ?? initial.ItemLines;
  const vatMode = withGrn ? grnVatMode(grnLines) : itemVatMode;
  const totals = sumAmounts(
    withGrn ? grnLines.map(grnAmounts) : itemLines.map((line) => itemAmounts(line, vatMode)),
  );

  const title = header
    ? t('document.editTitle', { code: header.PurchaseReturnCode })
    : t(withGrn ? 'purchaseReturn.createWithGrn' : 'purchaseReturn.createWithoutGrn');
  const mayWrite = header ? access.edit : access.create;

  const report = (problem: ReturnProblem | null) =>
    problem
      ? Promise.reject(
          new Error(
            `${problem.item}: ${t(`purchaseReturn.problem.${problem.key}`, { max: formatQuantity(problem.max) })}`,
          ),
        )
      : Promise.resolve();

  const checkGrnLines = (_rule: unknown, lines: GrnLine[]) => {
    if (!lines.some(isReturned)) return Promise.reject(new Error(t('purchaseReturn.noQty')));
    const date = form.getFieldValue('TransactionDate');
    return report(
      firstProblem(lines, (line) =>
        grnLineProblem(line, maxReturnQty(line, lines), grnVatMode(lines), date),
      ),
    );
  };

  const checkItemLines = (_rule: unknown, lines: ItemLine[]) =>
    lines.length
      ? report(firstProblem(lines, (line) => itemLineProblem(line, form.getFieldValue('VatMode'))))
      : Promise.reject(new Error(t('document.noItems')));

  const startAnother = ({ BranchId, WarehouseId }: ReturnFormValues) => {
    form.resetFields();
    form.setFieldsValue({ BranchId, WarehouseId });
    setFormKey((key) => key + 1);
  };

  const submit = async (values: ReturnFormValues, action: string) => {
    try {
      const saved = await save.mutateAsync({ values, withGrn, saved: header });
      void message.success(t('purchaseReturn.saved', { code: saved.PurchaseReturnCode }));
      if (action === 'another') startAnother(values);
      else void navigate(returnViewPath(saved.PurchaseReturnId), { replace: true });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormPageLayout<ReturnFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('document.formSubtitle', { unit: bu.name })}
      backTo={PURCHASE_RETURN_LOCATION}
      cancelTo={PURCHASE_RETURN_LOCATION}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: t('common.save'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: !mayWrite,
        },
        {
          key: 'another',
          label: t('purchaseReturn.saveAnother'),
          description: t('purchaseReturn.saveAnotherHint'),
          icon: <AppIcon name="plus" />,
          hidden: !mayWrite || !!header,
        },
      ]}
      sections={[
        {
          key: 'details',
          content: (
            <ReturnHeaderFields
              saved={header}
              withGrn={withGrn}
              locked={withGrn ? grnLines.some(isReturned) : itemLines.length > 0}
            />
          ),
        },
        {
          key: 'items',
          content: (
            <DetailSection
              title={t('document.sectionItems')}
              description={t(withGrn ? 'purchaseReturn.grnHint' : 'purchaseReturn.itemsHint')}
            >
              {withGrn ? (
                <Form.Item
                  key="grn"
                  name="GrnLines"
                  dependencies={['TransactionDate']}
                  rules={[{ validator: checkGrnLines }]}
                  validateStatus=""
                  className="erp-lines__field"
                >
                  <GrnLines
                    key={formKey}
                    source={{
                      supplierId,
                      branchId,
                      warehouseId,
                      excludeReturnId: header?.PurchaseReturnId ?? 0,
                    }}
                    returnDate={returnDate}
                  />
                </Form.Item>
              ) : (
                <Form.Item
                  key="items"
                  name="ItemLines"
                  rules={[{ validator: checkItemLines }]}
                  validateStatus=""
                  className="erp-lines__field"
                >
                  <ItemLines
                    supplierId={supplierId}
                    warehouseId={warehouseId}
                    returnDate={returnDate}
                    vatMode={vatMode}
                  />
                </Form.Item>
              )}
            </DetailSection>
          ),
        },
        {
          key: 'totals',
          content: (
            <FieldSection title={t('document.sectionTotals')} columns={2}>
              <Field
                name="Remarks"
                label={t('document.remarks')}
                rules={withGrn ? undefined : required('document.remarks', true)}
              >
                <Input.TextArea maxLength={REMARKS_MAX} autoSize={{ minRows: 4 }} />
              </Field>
              <ReturnTotals totals={totals} vatMode={vatMode} />
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
