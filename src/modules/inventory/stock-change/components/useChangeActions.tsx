import { App } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useAttempt } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, type RowAction } from '@/shared/ui';
import { useDeleteStockChange, useFetchStockChange } from '../api';
import { editPath, STOCK_CHANGES, type StockChangeKind } from '../constants';
import type { ItemDisposeDetailDto, ItemDisposeRowDto } from '../types';
import { ChangePrint } from './ChangePrint';

export function useChangePrint() {
  const { t } = useTranslation();
  const fetchDetails = useFetchStockChange();
  const attempt = useAttempt();
  const [printing, setPrinting] = useState<{ details: ItemDisposeDetailDto; receipt: boolean }>();

  const print = (id: number, receipt: boolean) => () =>
    attempt(async () => setPrinting({ details: await fetchDetails(id), receipt }));

  return {
    printActionsOf: ({ ItemDisposeId: id }: ItemDisposeRowDto): RowAction[] => [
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
    printSheet: printing && <ChangePrint {...printing} onDone={() => setPrinting(undefined)} />,
  };
}

export function useChangeActions(kind: StockChangeKind, onDeleted?: () => void) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(STOCK_CHANGES[kind].list);
  const remove = useDeleteStockChange();
  const attempt = useAttempt();
  const { printActionsOf, printSheet } = useChangePrint();

  const actionsOf = (row: ItemDisposeRowDto): RowAction[] => {
    const { ItemDisposeId: id, Code: code } = row;
    return [
      ...printActionsOf(row),
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        hidden: !row.CanEdit || !access.edit,
        onClick: () => navigate(editPath(kind, id)),
      },
      {
        key: 'delete',
        label: t('master.delete'),
        icon: <AppIcon name="delete" />,
        danger: true,
        hidden: !row.CanDelete || !access.delete,
        confirm: {
          title: t('stockChange.deleteTitle', { code }),
          description: t('stockChange.deleteText'),
          okText: t('master.delete'),
          danger: true,
        },
        onClick: () =>
          attempt(async () => {
            await remove.mutateAsync({ id });
            void message.success(t('stockChange.deleted', { code }));
            onDeleted?.();
          }),
      },
    ];
  };

  return { actionsOf, printSheet };
}
