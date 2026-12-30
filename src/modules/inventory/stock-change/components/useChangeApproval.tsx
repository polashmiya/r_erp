import { useTranslation } from 'react-i18next';
import { useApproval } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import type { RowAction } from '@/shared/ui';
import { useApproveStockChange, useRejectStockChange, useReviewStockChange } from '../api';
import { APPROVALS, kindOf, type ApprovalKind } from '../constants';
import { amountsOf, totalRows } from '../totals';
import type { ItemDisposeRowDto } from '../types';
import { useChangePrint } from './useChangeActions';

export function useChangeApproval(approval: ApprovalKind) {
  const { t } = useTranslation();
  const access = usePermission(APPROVALS[approval].list);
  const review = useReviewStockChange();
  const approve = useApproveStockChange();
  const reject = useRejectStockChange();
  const { printActionsOf, printSheet } = useChangePrint();
  const { approvalActionsOf, approvalModal } = useApproval({
    allowed: access.edit,
    approveWithNote: true,
    review: ({ id, note }) => review.mutateAsync({ id, comment: note }),
    approve: ({ id, note }) => approve.mutateAsync({ id, comment: note }),
    reject: ({ id, note }) => reject.mutateAsync({ id, comment: note }),
  });

  const actionsOf = (row: ItemDisposeRowDto): RowAction[] => {
    const kind = kindOf(row.AdjustmentTypeId);
    if (!row.CanApprove) return printActionsOf(row);
    const totals = totalRows(t, kind, { items: row.TotalItems, ...amountsOf(kind, row) });
    return [
      ...printActionsOf(row),
      ...approvalActionsOf({
        id: row.ItemDisposeId,
        code: row.Code,
        canReview: row.CanSendToReview,
        approveText: t(`${kind}.approveText`),
        impact: [
          { label: t('document.warehouse'), value: `${row.BranchName} · ${row.WarehouseName}` },
          ...totals.map(([label, value], index) => ({
            label,
            value,
            strong: index === totals.length - 1,
          })),
        ],
      }),
    ];
  };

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
