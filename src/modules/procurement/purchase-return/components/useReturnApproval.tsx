import { useTranslation } from 'react-i18next';
import { useApproval } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import type { RowAction } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { useApproveReturn, useRejectReturn } from '../api';
import { PURCHASE_RETURN_APPROVAL } from '../constants';
import type { PurchaseReturnRowDto } from '../types';
import { useReturnPrint, type ReturnRow } from './useReturnActions';

type PendingReturn = ReturnRow &
  Pick<PurchaseReturnRowDto, 'SupplierName' | 'BranchName' | 'WarehouseName'> & {
    qty: number;
    net: number;
  };

export function useReturnApproval() {
  const { t } = useTranslation();
  const access = usePermission(PURCHASE_RETURN_APPROVAL);
  const approve = useApproveReturn();
  const reject = useRejectReturn();
  const { printActionsOf, printSheet } = useReturnPrint();
  const { approvalActionsOf, approvalModal } = useApproval({
    allowed: access.edit,
    approve: ({ id }) => approve.mutateAsync({ id }),
    reject: ({ id, note }) => reject.mutateAsync({ id, reason: note }),
  });

  const actionsOf = (row: PendingReturn): RowAction[] => [
    ...printActionsOf(row),
    ...(row.Status === 'Pending'
      ? approvalActionsOf({
          id: row.PurchaseReturnId,
          code: row.PurchaseReturnCode,
          approveText: t('purchaseReturn.approveText'),
          impact: [
            { label: t('document.supplier'), value: row.SupplierName },
            { label: t('document.warehouse'), value: `${row.BranchName} · ${row.WarehouseName}` },
            { label: t('purchaseReturn.stockOut'), value: formatQuantity(row.qty) },
            { label: t('purchaseReturn.net'), value: formatMoney(row.net), strong: true },
          ],
        })
      : []),
  ];

  return {
    actionsOf,
    overlays: (
      <>
        {printSheet}
        {approvalModal}
      </>
    ),
  };
}
