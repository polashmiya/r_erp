import { Button, Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/config/paths';
import { useMe, useSessionStore } from '@/shared/session';
import { useThemeStore, type ModePreference } from '@/shared/theme';
import {
  AppIcon,
  CardGrid,
  DescriptionList,
  LanguageSegmented,
  PageContainer,
  SectionCard,
  StatusTag,
} from '@/shared/ui';
import { AvatarCard } from '../components/AvatarCard';
import '../profile.css';

const modes: ModePreference[] = ['light', 'dark', 'system'];

export function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const me = useMe();
  const units = useSessionStore((s) => s.units);
  const unit = useSessionStore((s) => s.unit);
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  if (!me) return null;

  const defaultUnit = units.find(
    (u) => u.accountId === me.AccountID && u.businessUnitId === me.BusinessUnitID,
  );

  return (
    <PageContainer
      title={t('profile.title')}
      subTitle={t('profile.subtitle')}
      crumbs={[t('profile.title')]}
    >
      <CardGrid columns="1-2">
        <AvatarCard />
        <SectionCard
          title={t('profile.account')}
          extra={
            me.IsBackupOperator && (
              <StatusTag tone="warning">{t('profile.backupOperator')}</StatusTag>
            )
          }
        >
          <DescriptionList
            columns={2}
            items={[
              { key: 'login', label: t('profile.loginId'), value: me.UserLoginId, code: true },
              { key: 'email', label: t('profile.email'), value: me.Email },
              { key: 'role', label: t('profile.role'), value: me.RoleName },
              { key: 'default', label: t('profile.defaultUnit'), value: defaultUnit?.name },
              { key: 'current', label: t('profile.currentUnit'), value: unit?.name },
              { key: 'address', label: t('profile.address'), value: unit?.address, wide: true },
            ]}
          />
        </SectionCard>
      </CardGrid>
      <CardGrid columns="1-1">
        <SectionCard title={t('profile.preferences')}>
          <div className="profile-pref">
            <span className="profile-pref__label">{t('profile.themeMode')}</span>
            <Segmented<ModePreference>
              value={mode}
              onChange={setMode}
              options={modes.map((value) => ({ value, label: t(`theme.${value}`) }))}
            />
          </div>
          <div className="profile-pref">
            <span className="profile-pref__label">{t('profile.language')}</span>
            <LanguageSegmented />
          </div>
          <p className="profile-note">{t('profile.preferencesHint')}</p>
        </SectionCard>
        <SectionCard title={t('profile.security')}>
          <div className="profile-pref">
            <span>{t('profile.securityText')}</span>
            <Button icon={<AppIcon name="lock" />} onClick={() => navigate(paths.changePassword)}>
              {t('shell.changePassword')}
            </Button>
          </div>
        </SectionCard>
      </CardGrid>
    </PageContainer>
  );
}
