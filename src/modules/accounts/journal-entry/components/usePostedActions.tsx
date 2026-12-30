import { App, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { DocumentDateField, ReasonModal, useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import type { VoucherDto } from '@/kits/vouchers';
import { useDisclosure } from '@/shared/hooks';
import { AppIcon, Field, FormModal, type ActionItem } from '@/shared/ui';
import { useChangePostedDate, useDeletePosted, useIsMasterUser } from '../api';
import { TEXT_MAX } from '../constants';

interface DateValues {
  NewTransactionDate: string;
  Remarks: string;
}

export function usePostedActions(onDeleted: () => void) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();
  const isMasterUser = useIsMasterUser();
  const changeDate = useChangePostedDate();
  const remove = useDeletePosted();
  const changing = useDisclosure<VoucherDto>();
  const removing = useDisclosure<VoucherDto>();

  const run = async (work: () => Promise<unknown>, done: string, voucher?: VoucherDto) => {
    try {
      await work();
      void message.success(t(done, { code: voucher?.Code }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const idOf = (voucher?: VoucherDto) => ({ SubLedgerHeaderId: voucher?.SubLedgerHeaderId ?? 0 });

  const actionsOf = (voucher: VoucherDto): ActionItem[] => {
    const hidden = !isMasterUser || !voucher.IsManual || !voucher.SubLedgerHeaderId;
    return [
      {
        key: 'delete',
        label: t('journal.delete'),
        icon: <AppIcon name="delete" />,
        variant: 'danger',
        hidden,
        onClick: () => removing.onOpen(voucher),
      },
      {
        key: 'changeDate',
        label: t('journal.changeDate'),
        icon: <AppIcon name="calendar" />,
        hidden,
        onClick: () => changing.onOpen(voucher),
      },
    ];
  };

  const modals = (
    <>
      <FormModal<DateValues>
        open={changing.open}
        title={t('journal.changeDateTitle', { code: changing.data?.Code })}
        subtitle={t('journal.changeDateText')}
        submitText={t('journal.changeDate')}
        onSubmit={({ NewTransactionDate, Remarks }) =>
          run(
            () =>
              changeDate.mutateAsync({
                ...idOf(changing.data),
                NewTransactionDate,
                Remarks: Remarks.trim(),
              }),
            'journal.dateChanged',
            changing.data,
          )
        }
        onClose={changing.onClose}
      >
        <DocumentDateField name="NewTransactionDate" label="journal.newDate" />
        <Field name="Remarks" label={t('journal.reason')} rules={required('journal.reason', true)}>
          <Input.TextArea maxLength={TEXT_MAX} showCount autoSize={{ minRows: 3 }} />
        </Field>
      </FormModal>
      <ReasonModal
        open={removing.open}
        title={t('journal.deleteTitle', { code: removing.data?.Code })}
        text={t('journal.deleteText')}
        label="journal.reason"
        submitText={t('journal.delete')}
        onSubmit={async (Remarks) => {
          await run(
            () => remove.mutateAsync({ ...idOf(removing.data), Remarks }),
            'journal.deleted',
            removing.data,
          );
          onDeleted();
        }}
        onClose={removing.onClose}
      />
    </>
  );

  return { actionsOf, modals };
}
