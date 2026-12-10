import { App, Button, Upload } from 'antd';
import { useTranslation } from 'react-i18next';
import { appConfig } from '@/config/app.config';
import { useMe } from '@/shared/session';
import { AppIcon, SectionCard, UserAvatar } from '@/shared/ui';
import { toAvatarDataUrl } from '../avatar-image';
import { useAvatar, useAvatarStore } from '../avatar-store';

const MEGABYTE = 1024 * 1024;

export function AvatarCard() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const me = useMe();
  const avatar = useAvatar(me?.UserId);
  const { setAvatar, removeAvatar } = useAvatarStore();
  const maxMb = appConfig.avatarMaxBytes / MEGABYTE;

  if (!me) return null;

  const pick = async (file: File) => {
    if (!file.type.startsWith('image/')) return void message.error(t('profile.photoInvalid'));
    if (file.size > appConfig.avatarMaxBytes)
      return void message.error(t('profile.photoTooLarge', { size: maxMb }));
    try {
      setAvatar(me.UserId, await toAvatarDataUrl(file, appConfig.avatarSize));
      void message.success(t('profile.photoSaved'));
    } catch {
      void message.error(t('profile.photoInvalid'));
    }
  };

  const remove = () => {
    removeAvatar(me.UserId);
    void message.success(t('profile.photoRemoved'));
  };

  return (
    <SectionCard title={t('profile.photo')}>
      <div className="profile-photo">
        <span className="profile-photo__avatar">
          <UserAvatar
            user={{ name: me.UserFirstName || me.UserLoginId, avatarUrl: avatar }}
            large
          />
        </span>
        <div className="profile-photo__name">{me.UserFirstName || me.UserLoginId}</div>
        <div className="profile-photo__meta">{me.RoleName}</div>
        <div className="profile-photo__actions">
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={(file) => {
              void pick(file);
              return false;
            }}
          >
            <Button icon={<AppIcon name="camera" />}>
              {avatar ? t('profile.change') : t('profile.upload')}
            </Button>
          </Upload>
          {avatar && (
            <Button type="text" danger onClick={remove}>
              {t('profile.remove')}
            </Button>
          )}
        </div>
        <p className="profile-photo__hint">{t('profile.photoHint', { size: maxMb })}</p>
      </div>
    </SectionCard>
  );
}
