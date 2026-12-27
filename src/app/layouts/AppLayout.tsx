import { App } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useMatches, useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { appConfig } from '@/config/app.config';
import { paths } from '@/config/paths';
import { signOut, switchBusinessUnit, useKeepAlive } from '@/modules/auth';
import { useAvatar } from '@/modules/profile';
import { useSessionStore } from '@/shared/session';
import { AppShell, BusinessUnitSwitcher } from '@/shared/ui';
import { dashboardNode, toMenuNodes } from '../menu';
import { routeFeature } from '../route-handle';
import { FeatureGate } from './FeatureGate';
import { NoBusinessUnit } from './NoBusinessUnit';

export function AppLayout() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const activePath = routeFeature(useMatches())?.feature;
  const { me, menu, units, unit } = useSessionStore(
    useShallow((s) => ({ me: s.me, menu: s.menu, units: s.units, unit: s.unit })),
  );
  const avatar = useAvatar(me?.UserId);
  useKeepAlive();

  const nodes = useMemo(
    () => [dashboardNode(t('menu.dashboard')), ...toMenuNodes(menu)],
    [menu, t],
  );

  const logout = async () => {
    await signOut();
    navigate(paths.login, { replace: true });
  };

  const changeUnit = async (key: string) => {
    const next = units.find((u) => u.key === key);
    if (!next) return;
    try {
      await switchBusinessUnit(next);
      navigate(paths.home);
      void message.success(t('bu.switched', { name: next.name }));
    } catch {
      void message.error(t('bu.switchFailed'));
    }
  };

  if (!me) return null;
  const name = me.UserFirstName || me.UserLoginId;

  return (
    <AppShell
      workspace={{ name: appConfig.name, subtitle: unit?.accountName }}
      menu={nodes}
      activePath={activePath}
      user={{
        name,
        email: me.Email,
        role: me.RoleName,
        avatarUrl: avatar,
        tags: [me.RoleName, t('shell.unitCount', { count: units.length })],
      }}
      businessUnit={
        <BusinessUnitSwitcher
          units={units.map((u) => ({
            id: u.key,
            code: u.accountName,
            name: u.name,
            description: u.address,
          }))}
          currentId={unit?.key}
          onChange={(key) => void changeUnit(key)}
        />
      }
      onProfile={() => navigate(paths.profile)}
      onChangePassword={() => navigate(paths.changePassword)}
      onLogout={() => void logout()}
    >
      {unit ? (
        <FeatureGate>
          <Outlet />
        </FeatureGate>
      ) : (
        <NoBusinessUnit onSignOut={() => void logout()} />
      )}
    </AppShell>
  );
}
