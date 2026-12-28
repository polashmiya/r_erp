import { useTranslation } from 'react-i18next';
import { StatusTag } from '@/shared/ui';
import type { ReceiveStatus } from '../types';

export function ReceiveStatusTag({ status }: { status: ReceiveStatus }) {
  const { t } = useTranslation();
  return (
    <StatusTag tone={status === 'Received' ? 'success' : 'warning'} dot>
      {t(`purchaseReceive.status_${status}`)}
    </StatusTag>
  );
}
