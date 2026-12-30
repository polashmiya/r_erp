import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentDateField, LocationFields, roundAmount, useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, DetailSection, Field, FieldSection, FormPageLayout } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { useSaveStockChange, useStockLines } from '../api';
import { lineProblem, sumLines } from '../calculation';
import { REMARKS_MAX, STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { newStockChange, toStockChangeForm } from '../request';
import type { ItemDisposeDetailDto, StockChangeFormValues, StockLine } from '../types';
import { ChangeTotals } from './ChangeTotals';
import { StockLines } from './StockLines';

const DRAFT_FIELDS = ['TransactionDate', 'BranchId', 'WarehouseId'];

export function ChangeForm({
  kind,
  details,
}: {
  kind: StockChangeKind;
  details?: ItemDisposeDetailDto;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const required = useRequired();
  const bu = useBu();
  const { list, typeId } = STOCK_CHANGES[kind];
  const access = usePermission(list);
  const [form] = Form.useForm<StockChangeFormValues>();
  const [initial] = useState(() => (details ? toStockChangeForm(details) : newStockChange()));
  const save = useSaveStockChange();
  const header = details?.Header;
  const mayWrite = header ? access.edit : access.create;

  const branchId = Form.useWatch('BranchId', form);
  const source = {
    warehouseId: Form.useWatch('WarehouseId', form),
    asOfDate: Form.useWatch('TransactionDate', form),
    excludeItemDisposeId: header?.ItemDisposeId ?? 0,
    adjustmentTypeId: typeId,
  };
  const stock = useStockLines(Form.useWatch('Items', form) ?? initial.Items, source);

  const title = header ? t('document.editTitle', { code: header.Code }) : t(`${kind}.new`);

  const checkLines = (_rule: unknown, lines: StockLine[]) => {
    if (!lines.length) return Promise.reject(new Error(t('document.noItems')));
    for (const line of stock.resolve(lines)) {
      const problem = lineProblem(line);
      if (!problem) continue;
      const text = t(`stockChange.problem.${problem.key}`, { max: formatQuantity(problem.max) });
      return Promise.reject(new Error(`${line.ItemName.trim()}: ${text}`));
    }
    return Promise.resolve();
  };

  const checkDraft = ({ Items }: StockChangeFormValues) => {
    const empty = Items.find((line) => !roundAmount(line.Qty));
    if (!empty) return;
    const text = `${empty.ItemName.trim()}: ${t('stockChange.problem.noQty')}`;
    form.setFields([{ name: 'Items', errors: [text] }]);
    void message.error(text);
    throw new Error(text);
  };

  const submit = async (values: StockChangeFormValues, action: string) => {
    const isDraft = action === 'draft';
    if (isDraft) checkDraft(values);
    try {
      const saved = await save.mutateAsync({
        kind,
        values,
        id: header?.ItemDisposeId ?? 0,
        isDraft,
      });
      void message.success(
        t(isDraft ? 'document.savedDraft' : 'document.savedPending', {
          code: saved.ItemDisposeCode,
        }),
      );
      if (action === 'another') {
        form.resetFields();
        form.setFieldsValue({ BranchId: values.BranchId, WarehouseId: values.WarehouseId });
      } else void navigate(viewPath(kind, saved.ItemDisposeId), { replace: true });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormPageLayout<StockChangeFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('document.formSubtitle', { unit: bu.name })}
      backTo={list}
      cancelTo={list}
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
          key: 'draft',
          label: t('common.saveDraft'),
          description: t('common.saveDraftHint'),
          icon: <AppIcon name="file-text" />,
          validate: DRAFT_FIELDS,
          hidden: !mayWrite || header?.Status === 'Pending',
        },
        {
          key: 'another',
          label: t('document.saveAnother'),
          description: t('document.saveAnotherHint'),
          icon: <AppIcon name="plus" />,
          hidden: !mayWrite || !!header,
        },
      ]}
      sections={[
        {
          key: 'details',
          content: (
            <FieldSection title={t(`${kind}.sectionDetails`)} columns={3}>
              <DocumentDateField />
              <LocationFields saved={header} />
            </FieldSection>
          ),
        },
        {
          key: 'items',
          content: (
            <DetailSection title={t('document.sectionItems')} description={t(`${kind}.itemsHint`)}>
              <Form.Item
                name="Items"
                rules={[{ validator: checkLines }]}
                validateStatus=""
                className="erp-lines__field"
              >
                <StockLines source={source} branchId={branchId} stock={stock} />
              </Form.Item>
            </DetailSection>
          ),
        },
        {
          key: 'totals',
          content: (
            <FieldSection
              title={t('document.sectionTotals')}
              description={t('stockChange.estimateHint')}
              columns={2}
            >
              <Field
                name="Remarks"
                label={t('document.remarks')}
                rules={required('document.remarks', true)}
              >
                <Input.TextArea
                  maxLength={REMARKS_MAX}
                  showCount
                  autoSize={{ minRows: 4 }}
                  placeholder={t(`${kind}.remarksPlaceholder`)}
                />
              </Field>
              <ChangeTotals kind={kind} sums={sumLines(stock.lines)} />
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
