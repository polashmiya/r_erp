import { useTranslation } from 'react-i18next';
import { useApproval } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import type { RowAction } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useProcessVouchers } from '../api';
import { JOURNAL_APPROVAL } from '../constants';
import { toApprovalRequest } from '../request';
import type { JournalRowDto } from '../types';

export function useVoucherApproval(onDone: () => void) {
  const { t } = useTranslation();
  const access = usePermission(JOURNAL_APPROVAL);
  const process = useProcessVouchers();

  const run = async (ids: number[], approve: boolean, reason: string | null) => {
    await process.mutateAsync(toApprovalRequest(ids, approve, reason));
    onDone();
  };

  const { approvalActionsOf, approvalModal } = useApproval<number[]>({
    allowed: access.edit,
    approve: ({ id }) => run(id, true, null),
    reject: ({ id, note }) => run(id, false, note),
  });

  const actionsOf = (rows: JournalRowDto[]): RowAction[] => {
    const [first] = rows;
    if (!first) return [];
    const isOne = rows.length === 1;
    const total = rows.reduce((sum, row) => sum + row.Amount, 0);
    return approvalActionsOf({
      id: rows.map((row) => row.JournalVoucherHeaderId),
      code: isOne ? first.Code : t('journal.vouchers', { count: rows.length }),
      approveText: t(isOne ? 'journal.approveText' : 'journal.approveManyText'),
      impact: [
        ...(isOne
          ? [
              { label: t('journal.type'), value: first.TransactionTypeName },
              { label: t('document.branch'), value: first.BranchName },
            ]
          : []),
        { label: t('journal.amount'), value: formatMoney(total), strong: true },
      ],
    });
  };

  return { actionsOf, approvalModal };
}
