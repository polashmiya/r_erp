import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentSummary, LinesSection, toTotalRows } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, Field, FieldSection, FormPageLayout, useConfirm } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { usePaymentTypes, useSaveReceive } from '../api';
import { lineProblem, receiveProblem, sumLines } from '../calculation';
import { PURCHASE_RECEIVE_LOCATION, receiveViewPath } from '../constants';
import { newReceive, toReceiveForm } from '../request';
import { totalRows } from '../totals';
import type { PurchaseReceiveDetailsDto, ReceiveFormValues, ReceiveLine } from '../types';
import { ReceiveHeaderFields } from './ReceiveHeaderFields';
import { ReceiveLines } from './ReceiveLines';

const DRAFT_FIELDS = ['SupplierId', 'TransactionDate', 'BranchId', 'WarehouseId', 'Items'];
const DETAIL_FIELDS = [
  'SupplierId',
  'TransactionDate',
  'BranchId',
  'WarehouseId',
  'ChallanNo',
  'PaymentTypeId',
  'PaymentDays',
];

export function ReceiveForm({ details }: { details?: PurchaseReceiveDetailsDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const bu = useBu();
  const access = usePermission(PURCHASE_RECEIVE_LOCATION);
  const [form] = Form.useForm<ReceiveFormValues>();
  const [initial] = useState(() => (details ? toReceiveForm(details) : newReceive()));
  const save = useSaveReceive();
  const paymentTypes = usePaymentTypes();
  const header = details?.Header;

  const paymentTypeId = Form.useWatch('PaymentTypeId', form);
  const warehouseId = Form.useWatch('WarehouseId', form);
  const supplierId = Form.useWatch('SupplierId', form);
  const vatMode = Form.useWatch('VatMode', form) ?? initial.VatMode;
  const lines = Form.useWatch('Items', form) ?? initial.Items;
  const needsPaymentDays = !!paymentTypes.data?.find((type) => type.PaymentTypeId === paymentTypeId)
    ?.RequiresPaymentDays;

  const title = header
    ? t('document.editTitle', { code: header.PurchaseReceiveCode })
    : t('purchaseReceive.createTitle');
  const mayWrite = header ? access.edit : access.create;

  const checkLines = (_rule: unknown, items: ReceiveLine[]) => {
    if (!items.length) return Promise.reject(new Error(t('document.noItems')));
    const mode = form.getFieldValue('VatMode');
    const bad = items.find((line) => lineProblem(line, mode));
    return bad
      ? Promise.reject(
          new Error(`${bad.ItemName}: ${t(`purchaseReceive.problem.${lineProblem(bad, mode)}`)}`),
        )
      : Promise.resolve();
  };

  const confirmReceive = async (values: ReceiveFormValues) => {
    const problem = receiveProblem(values.Items, values.VatMode);
    if (problem) {
      const text = [problem.line?.ItemName, t(`purchaseReceive.problem.${problem.key}`)]
        .filter(Boolean)
        .join(': ');
      form.setFields([{ name: 'Items', errors: [text] }]);
      void message.error(text);
      return false;
    }
    return confirm({
      title: t('purchaseReceive.receiveTitle'),
      description: t('purchaseReceive.receiveText'),
      okText: t('purchaseReceive.receive'),
    });
  };

  const submit = async (values: ReceiveFormValues, action: string) => {
    const receive = action === 'receive';
    if (receive && !(await confirmReceive(values))) throw new Error(action);
    try {
      const saved = await save.mutateAsync({
        id: header?.PurchaseReceiveId ?? 0,
        values,
        needsPaymentDays,
        receive,
      });
      void message.success(
        t(receive ? 'purchaseReceive.received' : 'document.savedDraft', {
          code: saved.PurchaseReceiveCode,
        }),
      );
      void navigate(receiveViewPath(saved.PurchaseReceiveId), { replace: true });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormPageLayout<ReceiveFormValues>
      form={form}
      initialValues={initial}
      title={title}
      crumbs={[title]}
      subTitle={t('document.formSubtitle', { unit: bu.name })}
      backTo={PURCHASE_RECEIVE_LOCATION}
      cancelTo={PURCHASE_RECEIVE_LOCATION}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'draft',
          label: t('common.saveDraft'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          validate: DRAFT_FIELDS,
          hidden: !mayWrite,
        },
        {
          key: 'receive',
          label: t('purchaseReceive.receive'),
          icon: <AppIcon name="check" />,
          variant: 'primary',
          standalone: true,
          hidden: !mayWrite,
        },
      ]}
      totals={toTotalRows([
        [t('document.sectionItems'), formatQuantity(lines.length)],
        ...totalRows(t, sumLines(lines, vatMode), vatMode),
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
              content: <ReceiveHeaderFields saved={header} needsPaymentDays={needsPaymentDays} />,
            },
          ],
        },
        {
          key: 'items',
          label: t('document.sectionItems'),
          fields: ['Items'],
          summary: t('document.itemCount', { count: lines.length }),
          count: lines.length,
          sections: [
            {
              key: 'items',
              content: (
                <LinesSection
                  title={t('document.sectionItems')}
                  keyboardHint={t('purchaseReceive.itemsHint')}
                  name="Items"
                  rules={[{ validator: checkLines }]}
                >
                  <ReceiveLines
                    vatMode={vatMode}
                    warehouseId={warehouseId}
                    supplierId={supplierId}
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
                  <Field wide name="Remarks" label={t('document.remarks')}>
                    <Input.TextArea autoSize={{ minRows: 2 }} />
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
