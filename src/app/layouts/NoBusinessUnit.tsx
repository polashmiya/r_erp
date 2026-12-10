import { Button, Result } from 'antd';
import { useTranslation } from 'react-i18next';

export function NoBusinessUnit({ onSignOut }: { onSignOut: () => void }) {
  const { t } = useTranslation();
  return (
    <Result
      status="warning"
      title={t('bu.noneTitle')}
      subTitle={t('bu.noneText')}
      extra={
        <Button type="primary" onClick={onSignOut}>
          {t('shell.logout')}
        </Button>
      }
    />
  );
}
