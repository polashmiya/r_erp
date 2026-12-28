import { App, Button } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, FormModal, NewPasswordFields } from '@/shared/ui';
import { useResetPassword } from '../api';

export function ResetPassword({ userId, name }: { userId: number; name: string }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [open, setOpen] = useState(false);
  const reset = useResetPassword();

  const submit = async ({ newPassword }: { newPassword: string }) => {
    try {
      await reset.mutateAsync({ UserId: userId, NewPassword: newPassword });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    void message.success(t('user.resetDone', { name }));
  };

  return (
    <>
      <Button size="small" icon={<AppIcon name="key" />} onClick={() => setOpen(true)}>
        {t('user.resetPassword')}
      </Button>
      <FormModal<{ newPassword: string }>
        open={open}
        onClose={() => setOpen(false)}
        title={t('user.resetTitle', { name })}
        subtitle={t('user.resetText')}
        size="sm"
        submitText={t('user.resetPassword')}
        danger
        onSubmit={submit}
      >
        <NewPasswordFields />
      </FormModal>
    </>
  );
}
