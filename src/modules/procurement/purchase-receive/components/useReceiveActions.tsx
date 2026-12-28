import { App } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { messageOf } from '@/kits/master-data';
import { usePermission } from '@/shared/session';
import { AppIcon, type RowAction } from '@/shared/ui';
import { useDeleteDraft, useFetchReceiveSheet, useReceiveDraft } from '../api';
import { PURCHASE_RECEIVE_LOCATION, receiveEditPath } from '../constants';
import type { PurchaseReceiveRowDto, ReceiveSheet } from '../types';
import { ReceivePrint } from './ReceivePrint';

type ReceiveRow = Pick<
  PurchaseReceiveRowDto,
  'PurchaseReceiveId' | 'PurchaseReceiveCode' | 'Status'
>;

export function useReceiveActions(onDeleted?: () => void) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(PURCHASE_RECEIVE_LOCATION);
  const receive = useReceiveDraft();
  const remove = useDeleteDraft();
  const fetchSheet = useFetchReceiveSheet();
  const [sheet, setSheet] = useState<ReceiveSheet>();

  const attempt = async (work: () => Promise<void>) => {
    try {
      await work();
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const actionsOf = ({
    PurchaseReceiveId: id,
    PurchaseReceiveCode: code,
    Status,
  }: ReceiveRow): RowAction[] => {
    const isDraft = Status === 'Draft';
    return [
      {
        key: 'print',
        label: t('purchaseReceive.print'),
        icon: <AppIcon name="print" />,
        onClick: () => attempt(async () => setSheet(await fetchSheet(id))),
      },
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        hidden: !isDraft || !access.edit,
        onClick: () => navigate(receiveEditPath(id)),
      },
      {
        key: 'receive',
        label: t('purchaseReceive.receive'),
        icon: <AppIcon name="check" />,
        hidden: !isDraft || !access.edit,
        confirm: {
          title: t('purchaseReceive.receiveDraftTitle', { code }),
          description: t('purchaseReceive.receiveText'),
          okText: t('purchaseReceive.receive'),
        },
        onClick: () =>
          attempt(async () => {
            const saved = await receive.mutateAsync(id);
            void message.success(
              t('purchaseReceive.received', { code: saved.PurchaseReceiveCode }),
            );
          }),
      },
      {
        key: 'delete',
        label: t('master.delete'),
        icon: <AppIcon name="delete" />,
        danger: true,
        hidden: !isDraft || !access.delete,
        confirm: {
          title: t('master.deleteTitle', { name: code }),
          description: t('master.deleteText'),
          okText: t('master.delete'),
          danger: true,
        },
        onClick: () =>
          attempt(async () => {
            await remove.mutateAsync(id);
            void message.success(t('master.deleted', { name: code }));
            onDeleted?.();
          }),
      },
    ];
  };

  return {
    actionsOf,
    printSheet: sheet && <ReceivePrint sheet={sheet} onDone={() => setSheet(undefined)} />,
  };
}
