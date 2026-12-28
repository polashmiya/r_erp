import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDisclosure } from '@/shared/hooks';
import { AppIcon, type RowAction } from '@/shared/ui';
import { DocumentTotals, type TotalRow } from './DocumentTotals';
import { ReasonModal } from './ReasonModal';
import { useAttempt } from './useAttempt';

export interface ApprovalTarget {
  id: number;
  code: string;
  impact: TotalRow[];
}

export function useApproval({
  allowed,
  approveText,
  approve,
  reject,
}: {
  allowed: boolean;
  approveText: string;
  approve: (id: number) => Promise<unknown>;
  reject: (input: { id: number; reason: string }) => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const attempt = useAttempt();
  const rejecting = useDisclosure<ApprovalTarget>();

  const submitReject = async (reason: string) => {
    const { id, code } = rejecting.data!;
    try {
      await reject({ id, reason });
      void message.success(t('document.rejected', { code }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const approvalActionsOf = (target: ApprovalTarget): RowAction[] => [
    {
      key: 'approve',
      label: t('document.approve'),
      icon: <AppIcon name="check" />,
      hidden: !allowed,
      confirm: {
        title: t('document.approveTitle', { code: target.code }),
        description: (
          <div className="erp-stack">
            <DocumentTotals rows={target.impact} />
            <span>{approveText}</span>
          </div>
        ),
        okText: t('document.approve'),
      },
      onClick: () =>
        attempt(async () => {
          await approve(target.id);
          void message.success(t('document.approved', { code: target.code }));
        }),
    },
    {
      key: 'reject',
      label: t('document.reject'),
      icon: <AppIcon name="close" />,
      danger: true,
      hidden: !allowed,
      onClick: () => rejecting.onOpen(target),
    },
  ];

  return {
    approvalActionsOf,
    rejectModal: (
      <ReasonModal
        open={rejecting.open}
        title={t('document.rejectTitle', { code: rejecting.data?.code })}
        label="document.rejectReason"
        submitText={t('document.reject')}
        onSubmit={submitReject}
        onClose={rejecting.onClose}
      />
    ),
  };
}
