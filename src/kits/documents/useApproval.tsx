import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useDisclosure } from '@/shared/hooks';
import { AppIcon, type RowAction } from '@/shared/ui';
import { DocumentTotals, type TotalRow } from './DocumentTotals';
import { ReasonModal } from './ReasonModal';
import { useAttempt } from './useAttempt';

const DONE = {
  review: 'document.sentToReview',
  approve: 'document.approved',
  reject: 'document.rejected',
};

type Step = keyof typeof DONE;
type RunStep<Id> = (input: { id: Id; note: string | null }) => Promise<unknown>;

export interface ApprovalTarget<Id = number> {
  id: Id;
  code: string;
  impact: TotalRow[];
  approveText: string;
  canReview?: boolean;
}

const impactOf = ({ impact, approveText }: ApprovalTarget<unknown>) => (
  <div className="erp-stack">
    <DocumentTotals rows={impact} />
    <span>{approveText}</span>
  </div>
);

export function useApproval<Id = number>({
  allowed,
  approveWithNote = false,
  review,
  approve,
  reject,
}: {
  allowed: boolean;
  approveWithNote?: boolean;
  review?: RunStep<Id>;
  approve: RunStep<Id>;
  reject: RunStep<Id>;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const attempt = useAttempt();
  const asking = useDisclosure<{ step: Step; target: ApprovalTarget<Id> }>();
  const { step = 'reject', target } = asking.data ?? {};

  const run = async (next: Step, { id, code }: ApprovalTarget<Id>, note: string | null) => {
    await { review, approve, reject }[next]?.({ id, note });
    void message.success(t(DONE[next], { code }));
  };

  const submit = async (note: string) => {
    try {
      await run(step, target!, note || null);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const approvalActionsOf = (row: ApprovalTarget<Id>): RowAction[] => [
    {
      key: 'review',
      label: t('document.review'),
      icon: <AppIcon name="send" />,
      hidden: !allowed || !review || !row.canReview,
      onClick: () => asking.onOpen({ step: 'review', target: row }),
    },
    {
      key: 'approve',
      label: t('document.approve'),
      icon: <AppIcon name="check" />,
      hidden: !allowed,
      ...(approveWithNote
        ? { onClick: () => asking.onOpen({ step: 'approve', target: row }) }
        : {
            confirm: {
              title: t('document.approveTitle', { code: row.code }),
              description: impactOf(row),
              okText: t('document.approve'),
            },
            onClick: () => attempt(() => run('approve', row, null)),
          }),
    },
    {
      key: 'reject',
      label: t('document.reject'),
      icon: <AppIcon name="close" />,
      danger: true,
      hidden: !allowed,
      onClick: () => asking.onOpen({ step: 'reject', target: row }),
    },
  ];

  return {
    approvalActionsOf,
    approvalModal: (
      <ReasonModal
        open={asking.open}
        title={t(`document.${step}Title`, { code: target?.code })}
        text={step !== 'approve' && t(`document.${step}Text`)}
        label={step === 'reject' ? 'document.rejectReason' : 'document.reviewComment'}
        optional={step !== 'reject'}
        submitText={t(`document.${step}`)}
        onSubmit={submit}
        onClose={asking.onClose}
      >
        {step === 'approve' && target && impactOf(target)}
      </ReasonModal>
    ),
  };
}
