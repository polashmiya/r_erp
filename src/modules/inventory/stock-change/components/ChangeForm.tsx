import { App, Form, Input } from 'antd';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  DocumentDateField,
  DocumentSummary,
  LinesSection,
  LocationFields,
  toTotalRows,
  useRequired,
} from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, Field, FieldSection, FormPageLayout } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { useSaveStockChange, useStockLines } from '../api';
import {
  isNothingChanged,
  lineProblem,
  qtyProblem,
  sumLines,
  type LineProblem,
} from '../calculation';
import { REMARKS_MAX, STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { newStockChange, toStockChangeForm } from '../request';
import { totalRows } from '../totals';
import type { ItemDisposeDetailDto, StockChangeFormValues, StockLine } from '../types';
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

  useEffect(() => {
    if (!stock.isFetching && form.getFieldError('Items').length)
      form.validateFields(['Items']).catch(() => undefined);
  }, [form, stock.isFetching]);

  const title = header ? t('document.editTitle', { code: header.Code }) : t(`${kind}.new`);

  const problemText = (line: StockLine, { key, max }: LineProblem) =>
    `${line.ItemName.trim()}: ${t(`stockChange.problem.${key}`, { max: formatQuantity(max) })}`;

  const checkLines = (_rule: unknown, lines: StockLine[]) => {
    if (!lines.length) return Promise.reject(new Error(t('document.noItems')));
    const known = stock.resolve(lines);
    for (const line of known) {
      const problem = lineProblem(kind, line);
      if (problem) return Promise.reject(new Error(problemText(line, problem)));
    }
    return kind === 'stockAdjustment' && isNothingChanged(known)
      ? Promise.reject(new Error(t('stockAdjustment.nothingChanged')))
      : Promise.resolve();
  };

  const checkDraft = ({ Items }: StockChangeFormValues) => {
    const wrong = Items.find((line) => qtyProblem(kind, line));
    if (!wrong) return;
    const text = problemText(wrong, qtyProblem(kind, wrong)!);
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
          phoneButton: true,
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
      totals={toTotalRows(totalRows(t, kind, sumLines(kind, stock.lines)))}
      phoneTabs
      steps={[
        {
          key: 'details',
          label: t('common.details'),
          fields: DRAFT_FIELDS,
          summary: <DocumentSummary />,
          sections: [
            {
              key: 'details',
              content: (
                <FieldSection title={t(`${kind}.sectionDetails`)} columns={3}>
                  <DocumentDateField />
                  <LocationFields saved={header} />
                </FieldSection>
              ),
            },
          ],
        },
        {
          key: 'items',
          label: t('document.sectionItems'),
          fields: ['Items'],
          summary: t('document.itemCount', { count: stock.lines.length }),
          count: stock.lines.length,
          sections: [
            {
              key: 'items',
              content: (
                <LinesSection
                  title={t('document.sectionItems')}
                  keyboardHint={t(`${kind}.itemsHint`)}
                  name="Items"
                  rules={[{ validator: checkLines }]}
                >
                  <StockLines kind={kind} source={source} branchId={branchId} stock={stock} />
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
                <FieldSection
                  title={t('document.sectionNotes')}
                  description={t('stockChange.estimateHint')}
                  columns={2}
                >
                  <Field
                    wide
                    name="Remarks"
                    label={t('document.remarks')}
                    rules={required('document.remarks', true)}
                  >
                    <Input.TextArea
                      maxLength={REMARKS_MAX}
                      showCount
                      autoSize={{ minRows: 2 }}
                      placeholder={t(`${kind}.remarksPlaceholder`)}
                    />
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
