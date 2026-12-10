import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { usePermission } from '@/shared/session';
import { ForbiddenResult, PlaceholderPage } from '@/shared/ui';

export function FeaturePlaceholderPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const access = usePermission(pathname);

  if (!access.view) return <ForbiddenResult />;

  return (
    <PlaceholderPage
      title={t('placeholder.title')}
      description={t('placeholder.text')}
      tag={t('placeholder.tag')}
    />
  );
}
