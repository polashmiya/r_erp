import { App } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useAttempt } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, type RowAction } from '@/shared/ui';
import { useCancelReturn, useFetchReturnSheet } from '../api';
import { PURCHASE_RETURN_LOCATION, returnEditPath } from '../constants';
import type { PurchaseReturnRowDto, ReturnSheet } from '../types';
import { ReturnPrint } from './ReturnPrint';

export type ReturnRow = Pick<
  PurchaseReturnRowDto,
  'PurchaseReturnId' | 'PurchaseReturnCode' | 'Status'
>;

export function useReturnPrint() {
  const { t } = useTranslation();
  const fetchSheet = useFetchReturnSheet();
  const attempt = useAttempt();
  const [printing, setPrinting] = useState<{ sheet: ReturnSheet; receipt: boolean }>();

  const print = (id: number, receipt: boolean) => () =>
    attempt(async () => setPrinting({ sheet: await fetchSheet(id), receipt }));

  return {
    printActionsOf: ({ PurchaseReturnId: id }: ReturnRow): RowAction[] => [
      {
        key: 'print',
        label: t('document.print'),
        icon: <AppIcon name="print" />,
        onClick: print(id, false),
      },
      {
        key: 'receipt',
        label: t('document.printReceipt'),
        icon: <AppIcon name="invoice" />,
        onClick: print(id, true),
      },
    ],
    printSheet: printing && <ReturnPrint {...printing} onDone={() => setPrinting(undefined)} />,
  };
}

export function useReturnActions() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(PURCHASE_RETURN_LOCATION);
  const cancel = useCancelReturn();
  const attempt = useAttempt();
  const { printActionsOf, printSheet } = useReturnPrint();

  const actionsOf = (row: ReturnRow): RowAction[] => {
    const { PurchaseReturnId: id, PurchaseReturnCode: code, Status } = row;
    const hidden = Status !== 'Pending' || !access.edit;
    return [
      ...printActionsOf(row),
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        hidden,
        onClick: () => navigate(returnEditPath(id)),
      },
      {
        key: 'cancel',
        label: t('purchaseReturn.cancel'),
        icon: <AppIcon name="close" />,
        danger: true,
        hidden,
        confirm: {
          title: t('purchaseReturn.cancelTitle', { code }),
          description: t('purchaseReturn.cancelText'),
          okText: t('purchaseReturn.cancel'),
          cancelText: t('purchaseReturn.keep'),
          danger: true,
        },
        onClick: () =>
          attempt(async () => {
            await cancel.mutateAsync({ id });
            void message.success(t('purchaseReturn.cancelled', { code }));
          }),
      },
    ];
  };

  return { actionsOf, printSheet };
}
