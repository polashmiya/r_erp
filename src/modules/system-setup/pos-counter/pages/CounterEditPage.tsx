import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useCounter } from '../api';
import { CounterForm } from '../components/CounterForm';
import { POS_COUNTER_LOCATION } from '../constants';

export function CounterEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const counter = useCounter(id);

  return (
    <PageState
      loading={counter.isLoading}
      missing={!counter.data}
      missingTitle={t('posCounter.notFound')}
      missingDescription={counter.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(POS_COUNTER_LOCATION),
        },
      ]}
    >
      <CounterForm key={id} row={counter.data} />
    </PageState>
  );
}
