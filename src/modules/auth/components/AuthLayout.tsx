import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { appConfig } from '@/config/app.config';
import { useApiHealth } from '@/shared/api';
import { AppIcon, LoginLayout } from '@/shared/ui';
import { useLoginOptions } from '../api';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { online } = useApiHealth();
  const options = useLoginOptions();
  const app = options.data?.DisplayName || appConfig.name;

  return (
    <LoginLayout
      appName={app}
      headline={t('login.headline')}
      description={t('login.description')}
      preview={{
        stats: [t('login.previewStat1'), t('login.previewStat2'), t('login.previewStat3')],
        publishedTitle: t('login.previewPublished'),
        publishedMeta: t('login.previewPublishedMeta'),
        roleNote: t('login.previewRole'),
      }}
      features={[
        {
          icon: <AppIcon name="box" />,
          title: t('login.featureMasters'),
          description: t('login.featureMastersText'),
        },
        {
          icon: <AppIcon name="shield" />,
          title: t('login.featureAccess'),
          description: t('login.featureAccessText'),
        },
        {
          icon: <AppIcon name="global" />,
          title: t('login.featureLanguage'),
          description: t('login.featureLanguageText'),
        },
      ]}
      footerNote={t('login.footer', { year: new Date().getFullYear(), app })}
      footerExtra={
        <span className={`erp-status-dot erp-status-dot--${online ? 'success' : 'warning'}`}>
          {online ? t('login.statusOk') : t('login.statusDown')}
        </span>
      }
    >
      {children}
    </LoginLayout>
  );
}
