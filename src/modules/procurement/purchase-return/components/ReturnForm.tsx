import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentSummary, LinesSection, toTotalRows, useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, Field, FieldSection, FormPageLayout } from '@/shared/ui';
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
import { totalRows } from '../totals';
import type { GrnLine, ItemLine, PurchaseReturnDetailsDto, ReturnFormValues } from '../types';
import { GrnLines } from './GrnLines';
import { ItemLines } from './ItemLines';
import { ReturnHeaderFields } from './ReturnHeaderFields';

const DETAIL_FIELDS = ['SupplierId', 'TransactionDate', 'BranchId', 'WarehouseId'];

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

  const lineCount = withGrn ? grnLines.filter(isReturned).length : itemLines.length;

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
      void message.success(t('document.savedPending', { code: saved.PurchaseReturnCode }));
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
          label: t('document.saveAnother'),
          description: t('document.saveAnotherHint'),
          icon: <AppIcon name="plus" />,
          hidden: !mayWrite || !!header,
        },
      ]}
      totals={toTotalRows([
        [t('document.sectionItems'), formatQuantity(lineCount)],
        ...totalRows(t, totals, vatMode),
      ])}
      phoneTabs
      steps={[
        {
          key: 'details',
          label: t('common.details'),
          fields: DETAIL_FIELDS,
          summary: <DocumentSummary supplierName={header?.SupplierName} />,
          sections: [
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
          ],
        },
        {
          key: 'items',
          label: t('document.sectionItems'),
          fields: [withGrn ? 'GrnLines' : 'ItemLines'],
          summary: t('document.itemCount', { count: lineCount }),
          count: lineCount,
          sections: [
            {
              key: 'items',
              content: withGrn ? (
                <LinesSection
                  key="grn"
                  title={t('document.sectionItems')}
                  keyboardHint={t('purchaseReturn.grnHint')}
                  name="GrnLines"
                  dependencies={['TransactionDate']}
                  rules={[{ validator: checkGrnLines }]}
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
                </LinesSection>
              ) : (
                <LinesSection
                  key="items"
                  title={t('document.sectionItems')}
                  keyboardHint={t('purchaseReturn.itemsHint')}
                  name="ItemLines"
                  rules={[{ validator: checkItemLines }]}
                >
                  <ItemLines
                    supplierId={supplierId}
                    warehouseId={warehouseId}
                    returnDate={returnDate}
                    vatMode={vatMode}
                  />
                </LinesSection>
              ),
            },
          ],
        },
        {
          key: 'review',
          label: t('common.review'),
          inTab: 'details',
          sections: [
            {
              key: 'notes',
              content: (
                <FieldSection title={t('document.sectionNotes')} columns={2}>
                  <Field
                    wide
                    name="Remarks"
                    label={t('document.remarks')}
                    rules={withGrn ? undefined : required('document.remarks', true)}
                  >
                    <Input.TextArea maxLength={REMARKS_MAX} autoSize={{ minRows: 2 }} />
                  </Field>
                </FieldSection>
              ),
            },
          ],
        },
      ]}
    />
  );
}
