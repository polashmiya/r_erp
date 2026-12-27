import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useCounterMessage, useCounters } from '../api';
import { CounterMessageForm } from '../components/CounterMessageForm';
import { COUNTER_MESSAGE_LOCATION } from '../constants';

export function CounterMessageEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const row = useCounterMessage(Number(params.get('id')));
  const counters = useCounters();

  return (
    <PageState
      loading={row.isPending || counters.isPending}
      missing={!row.data || !counters.data}
      missingTitle={t('counterMessage.notFound')}
      missingDescription={(row.error ?? counters.error)?.message}
      missingActions={[
        {
          key: 'back',
          label: t('counterMessage.backToList'),
          onClick: () => void navigate(COUNTER_MESSAGE_LOCATION),
        },
      ]}
    >
      <CounterMessageForm key={row.data?.MessageID} row={row.data} />
    </PageState>
  );
}
