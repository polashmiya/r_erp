import { App } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { FormModal } from '@/shared/ui';
import { useAssignCounterUsers } from '../api';
import type { AssignUsersFormValues, PosCounterDetailsDto } from '../types';
import { CounterUsersField } from './CounterUsersField';

export function AssignUsersModal({
  open,
  counter,
  onClose,
}: {
  open: boolean;
  counter: PosCounterDetailsDto;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const assign = useAssignCounterUsers();
  const initialValues = useMemo<AssignUsersFormValues>(
    () => ({ UserIds: counter.Users.map((user) => user.UserID) }),
    [counter],
  );

  const submit = async ({ UserIds }: AssignUsersFormValues) => {
    try {
      const result = await assign.mutateAsync({ counterId: counter.CounterID, userIds: UserIds });
      void message.success(
        t('posCounter.assigned', { count: result.UserCount, name: counter.CounterName }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormModal<AssignUsersFormValues>
      open={open}
      onClose={onClose}
      title={t('posCounter.assign')}
      subtitle={`${counter.CounterCode} · ${counter.CounterName}`}
      initialValues={initialValues}
      onSubmit={submit}
    >
      <CounterUsersField saved={counter.Users} />
    </FormModal>
  );
}
