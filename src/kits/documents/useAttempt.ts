import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';

export function useAttempt() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  return async (work: () => Promise<void>) => {
    try {
      await work();
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };
}
