import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import { useAttempt } from '@/kits/documents';
import { AppIcon, type RowAction } from '@/shared/ui';
import { useSetDefaultBom } from './api';
import type { BomActionStateDto } from './types';

interface Row {
  BomId: number;
  BomCode: string;
  IsDefault: boolean;
  Actions: BomActionStateDto;
}

export function useDefaultAction() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const attempt = useAttempt();
  const setDefault = useSetDefaultBom();

  return ({ BomId, BomCode, IsDefault, Actions }: Row): RowAction => ({
    key: 'default',
    label: Actions.CanSetDefault
      ? t('bom.setDefault')
      : (Actions.SetDefaultBlockedReason ?? t('bom.setDefault')),
    icon: <AppIcon name={IsDefault ? 'star-filled' : 'star'} />,
    disabled: !Actions.CanSetDefault,
    onClick: () =>
      attempt(async () => {
        await setDefault.mutateAsync(BomId);
        void message.success(t('bom.defaultSet', { code: BomCode }));
      }),
  });
}
