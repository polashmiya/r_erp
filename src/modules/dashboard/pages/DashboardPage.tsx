import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useMe, useSessionStore } from '@/shared/session';
import {
  DescriptionList,
  EmptyState,
  MenuIcon,
  PageContainer,
  SectionCard,
  useGreeting,
} from '@/shared/ui';
import '../dashboard.css';

export function DashboardPage() {
  const { t } = useTranslation();
  const greeting = useGreeting();
  const me = useMe();
  const unit = useSessionStore((s) => s.unit);
  const menu = useSessionStore((s) => s.menu);

  const modules = menu
    .map((module) => ({
      module,
      features: module.SubModules.flatMap((sub) => sub.Features).filter((f) => f.IsView > 0),
    }))
    .filter((entry) => entry.features.length > 0);

  return (
    <PageContainer
      title={t('dashboard.greeting', { greeting, name: me?.UserFirstName || me?.UserLoginId })}
      subTitle={unit && t('dashboard.workingIn', { unit: unit.name })}
    >
      <SectionCard>
        <DescriptionList
          columns={4}
          items={[
            { key: 'unit', label: t('dashboard.unit'), value: unit?.name },
            { key: 'account', label: t('dashboard.account'), value: unit?.accountName },
            { key: 'role', label: t('dashboard.role'), value: me?.RoleName },
            { key: 'address', label: t('dashboard.address'), value: unit?.address },
          ]}
        />
      </SectionCard>
      <SectionCard title={t('dashboard.modules')}>
        {modules.length === 0 ? (
          <EmptyState
            title={t('dashboard.noModulesTitle')}
            description={t('dashboard.noModulesText')}
          />
        ) : (
          <div className="dash-modules">
            {modules.map(({ module, features }) => (
              <div key={module.ModuleID}>
                <div className="dash-module__head">
                  <span className="dash-module__icon">
                    <MenuIcon name={module.ModuleIcon} />
                  </span>
                  <span>
                    <div className="dash-module__name">{module.ModuleName}</div>
                    <div className="dash-module__count">
                      {t('dashboard.screens', { count: features.length })}
                    </div>
                  </span>
                </div>
                <ul className="dash-module__links">
                  {features.map((feature) => (
                    <li key={feature.FeatureID}>
                      <Link to={feature.FeatureLocation}>{feature.FeatureName}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </PageContainer>
  );
}
