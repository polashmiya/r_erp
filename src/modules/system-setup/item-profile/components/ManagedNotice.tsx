import { Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { metalProfileEditPath } from '@/modules/system-setup/metal-profile/constants';
import { managerCode } from '../request';
import type { ItemDto } from '../types';

export function ManagedNotice({ row }: { row: ItemDto }) {
  const { t } = useTranslation();
  const code = managerCode(row);

  return (
    <Alert
      type="info"
      showIcon
      title={t('itemProfile.managedText', { code })}
      action={
        row.MetalProfileId && (
          <Link to={metalProfileEditPath(row.MetalProfileId)}>
            {t('itemProfile.openProfile', { code })}
          </Link>
        )
      }
    />
  );
}
