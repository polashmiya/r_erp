import { useTranslation } from 'react-i18next';
import { StatusTag, type StatusTone } from '@/shared/ui';
import type { BackupStatus } from '../types';

const STATUS_TONES: Record<BackupStatus, StatusTone> = {
  Running: 'info',
  Verified: 'success',
  Failed: 'danger',
  Cancelled: 'neutral',
};

export function BackupStatusTag({ status }: { status: BackupStatus }) {
  const { t } = useTranslation();
  return (
    <StatusTag tone={STATUS_TONES[status]} dot>
      {t(`backup.status.${status}`)}
    </StatusTag>
  );
}
