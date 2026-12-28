import { DetailSection, Timeline } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import { useTranslation } from 'react-i18next';

export interface DocumentEvent {
  EventName: string;
  ByUserName: string | null;
  At: string | null;
  Note: string | null;
}

export function DocumentHistory({ events }: { events: DocumentEvent[] }) {
  const { t } = useTranslation();
  return (
    <DetailSection title={t('document.history')}>
      <Timeline
        items={events.map((event) => ({
          key: `${event.EventName}-${event.At}`,
          title: t(`document.event_${event.EventName}`, { defaultValue: event.EventName }),
          detail: event.Note,
          meta: [event.ByUserName, formatDateTime(event.At)].filter(Boolean).join(' · '),
        }))}
      />
    </DetailSection>
  );
}
