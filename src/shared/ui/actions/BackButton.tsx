import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { useTranslation } from 'react-i18next';
import { useGoBack } from '@/shared/hooks/useGoBack';

export function BackButton({ to }: { to: string }) {
  const { t } = useTranslation();
  const goBack = useGoBack(to);

  return (
    <button type="button" className="erp-backbtn" aria-label={t('shell.back')} onClick={goBack}>
      <AppIcon name="arrow-left" />
    </button>
  );
}
