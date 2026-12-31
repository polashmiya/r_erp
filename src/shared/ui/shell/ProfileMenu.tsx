import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Dropdown, Flex, Typography } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { StatusTag } from '@/shared/ui/data-display/StatusTag';
import { LanguageSegmented } from '@/shared/ui/navigation/LanguageSegmented';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { initials } from '@/shared/utils/format';

export interface ShellUser {
  name: string;
  email?: string;
  role?: string;
  tags?: string[];
  avatarUrl?: string;
}

export function UserAvatar({
  user,
  large = false,
  online = false,
}: {
  user: ShellUser;
  large?: boolean;
  online?: boolean;
}) {
  return (
    <span className={`erp-avatar${large ? ' is-lg' : ''}`} aria-hidden="true">
      {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials(user.name)}
      {online && <span className="erp-avatar__online" />}
    </span>
  );
}

function MenuButton({
  icon,
  label,
  hint,
  danger,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`erp-menu-item${danger ? ' is-danger' : ''}`}
      onClick={onClick}
    >
      <span className="erp-menu-item__icon">{icon}</span>
      <span>{label}</span>
      {hint && <span className="erp-menu-item__hint">{hint}</span>}
    </button>
  );
}

export interface ProfileMenuProps {
  user: ShellUser;
  onProfile?: () => void;
  onPreferences: () => void;
  onShortcuts: () => void;
  onChangePassword?: () => void;
  onResetPassword?: () => void;
  onLogout?: () => void;
}

export function ProfileMenu({
  user,
  onProfile,
  onPreferences,
  onShortcuts,
  onChangePassword,
  onResetPassword,
  onLogout,
}: ProfileMenuProps) {
  const { t } = useTranslation();
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const run = (action?: () => void) => () => {
    setOpen(false);
    action?.();
  };

  const items = (
    <>
      {user.tags && user.tags.length > 0 && (
        <Flex gap={6} wrap className="erp-profile-menu__tags">
          {user.tags.map((tag, index) => (
            <StatusTag key={tag} tone={index === 0 ? 'primary' : 'neutral'}>
              {tag}
            </StatusTag>
          ))}
        </Flex>
      )}
      <div className="erp-menu-sep" />
      {onProfile && (
        <MenuButton
          icon={<AppIcon name="user" />}
          label={t('shell.profile')}
          onClick={run(onProfile)}
        />
      )}
      <MenuButton
        icon={<AppIcon name="setting" />}
        label={t('shell.preferences')}
        onClick={run(onPreferences)}
      />
      {onChangePassword && (
        <MenuButton
          icon={<AppIcon name="lock" />}
          label={t('shell.changePassword')}
          onClick={run(onChangePassword)}
        />
      )}
      {onResetPassword && (
        <MenuButton
          icon={<AppIcon name="mail" />}
          label={t('shell.resetPassword')}
          onClick={run(onResetPassword)}
        />
      )}
      <MenuButton
        icon={<AppIcon name="key" />}
        label={t('shell.shortcuts')}
        hint="?"
        onClick={run(onShortcuts)}
      />
      <Flex align="center" justify="space-between" className="erp-profile-menu__row">
        <span>{t('shell.language')}</span>
        <LanguageSegmented size="small" />
      </Flex>
      {onLogout && (
        <>
          <div className="erp-menu-sep" />
          <MenuButton
            icon={<AppIcon name="logout" />}
            label={t('shell.logout')}
            danger
            onClick={run(onLogout)}
          />
        </>
      )}
    </>
  );

  const panel = (
    <div className="erp-popover erp-profile-menu">
      <Flex gap={12} align="center" className="erp-profile-menu__head">
        <UserAvatar user={user} large />
        <div className="erp-stack is-tight">
          <Typography.Text strong ellipsis>
            {user.name}
          </Typography.Text>
          {user.email && (
            <Typography.Text type="secondary" ellipsis className="erp-text-sm">
              {user.email}
            </Typography.Text>
          )}
        </div>
      </Flex>
      {items}
    </div>
  );

  const trigger = (
    <button
      type="button"
      className="erp-profile"
      aria-label={t('shell.accountMenu', { name: user.name })}
      aria-expanded={open}
      onClick={phone ? () => setOpen(true) : undefined}
    >
      <UserAvatar user={user} online />
      <span className="erp-profile__text">
        <span className="erp-profile__name">{user.name}</span>
        {user.role && <span className="erp-profile__role">{user.role}</span>}
      </span>
      <span className="erp-profile__chev">
        <AppIcon name="down" />
      </span>
    </button>
  );

  if (phone)
    return (
      <>
        {trigger}
        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title={user.name}
          subtitle={user.email}
          lead={<UserAvatar user={user} large />}
        >
          {items}
        </BottomSheet>
      </>
    );

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      popupRender={() => panel}
    >
      {trigger}
    </Dropdown>
  );
}
