import { Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/config/paths';
import { metalProfileEditPath } from '@/modules/system-setup/metal-profile/constants';
import { managerCode } from '../request';
import type { ItemDto } from '../types';

export function ManagedNotice({ row }: { row: ItemDto }) {
  const { t } = useTranslation();
  const code = managerCode(row);
  const path = row.MetalProfileId
    ? metalProfileEditPath(row.MetalProfileId)
    : row.DesignId && `${paths.catalogDesignEdit}?id=${row.DesignId}`;

  return (
    <Alert
      type="info"
      showIcon
      title={t('itemProfile.managedText', { code })}
      action={path && <Link to={path}>{t('itemProfile.openProfile', { code })}</Link>}
    />
  );
}
