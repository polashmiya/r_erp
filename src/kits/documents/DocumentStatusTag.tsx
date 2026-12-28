import { useTranslation } from 'react-i18next';
import { StatusTag, type StatusTagProps } from '@/shared/ui';

const TONES = {
  Draft: 'warning',
  Pending: 'warning',
  'In Review': 'info',
  Received: 'success',
  Approved: 'success',
  Rejected: 'danger',
  Cancelled: 'neutral',
} satisfies Record<string, StatusTagProps['tone']>;

export type DocumentStatus = keyof typeof TONES;

export function DocumentStatusTag({ status }: { status: DocumentStatus }) {
  const { t } = useTranslation();
  return (
    <StatusTag tone={TONES[status]} dot>
      {t(`document.status_${status}`)}
    </StatusTag>
  );
}
