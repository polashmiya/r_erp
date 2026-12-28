import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { messageOf } from '@/kits/master-data';
import { useBu, usePermission } from '@/shared/session';
import {
  AppIcon,
  DetailSection,
  Field,
  FieldSection,
  FormPageLayout,
  useConfirm,
} from '@/shared/ui';
import { usePaymentTypes, useSaveReceive } from '../api';
import { lineProblem, receiveProblem, sumLines } from '../calculation';
import { PURCHASE_RECEIVE_LOCATION, receiveViewPath } from '../constants';
import { newReceive, toReceiveForm } from '../request';
import type { PurchaseReceiveDetailsDto, ReceiveFormValues, ReceiveLine } from '../types';
import { ReceiveHeaderFields } from './ReceiveHeaderFields';
import { ReceiveLines } from './ReceiveLines';
import { ReceiveTotals } from './ReceiveTotals';

const DRAFT_FIELDS = ['SupplierId', 'TransactionDate', 'BranchId', 'WarehouseId', 'Items'];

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
  const vatMode = Form.useWatch('VatMode', form) ?? initial.VatMode;
  const lines = Form.useWatch('Items', form) ?? initial.Items;
  const needsPaymentDays = !!paymentTypes.data?.find((type) => type.PaymentTypeId === paymentTypeId)
    ?.RequiresPaymentDays;

  const title = header
    ? t('purchaseReceive.editTitle', { code: header.PurchaseReceiveCode })
    : t('purchaseReceive.createTitle');
  const mayWrite = header ? access.edit : access.create;

  const checkLines = (_rule: unknown, items: ReceiveLine[]) => {
    if (!items.length) return Promise.reject(new Error(t('purchaseReceive.noItems')));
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
        t(receive ? 'purchaseReceive.received' : 'purchaseReceive.draftSaved', {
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
      subTitle={t('purchaseReceive.formSubtitle', { unit: bu.name })}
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
          standalone: true,
          hidden: !mayWrite,
        },
      ]}
      sections={[
        {
          key: 'details',
          content: <ReceiveHeaderFields saved={header} needsPaymentDays={needsPaymentDays} />,
        },
        {
          key: 'items',
          content: (
            <DetailSection
              title={t('purchaseReceive.sectionItems')}
              description={t('purchaseReceive.itemsHint')}
            >
              <Form.Item
                name="Items"
                rules={[{ validator: checkLines }]}
                className="erp-lines__field"
              >
                <ReceiveLines vatMode={vatMode} warehouseId={warehouseId} />
              </Form.Item>
            </DetailSection>
          ),
        },
        {
          key: 'totals',
          content: (
            <FieldSection title={t('purchaseReceive.sectionTotals')} columns={2}>
              <Field name="Remarks" label={t('purchaseReceive.remarks')}>
                <Input.TextArea autoSize={{ minRows: 4 }} />
              </Field>
              <ReceiveTotals totals={sumLines(lines, vatMode)} vatMode={vatMode} />
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
