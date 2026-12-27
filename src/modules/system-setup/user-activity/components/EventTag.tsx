import { useTranslation } from 'react-i18next';
import { StatusTag, type StatusTone } from '@/shared/ui';

const EVENT_TONES: Record<string, StatusTone> = {
  Create: 'success',
  Edit: 'info',
  Delete: 'danger',
  Export: 'violet',
  Print: 'violet',
  Login: 'primary',
  Logout: 'primary',
  Approve: 'success',
  Reject: 'warning',
};

export function EventTag({ event }: { event: string }) {
  const { t } = useTranslation();
  return (
    <StatusTag tone={EVENT_TONES[event]}>
      {t(`userActivity.event.${event}`, { defaultValue: event })}
    </StatusTag>
  );
}
