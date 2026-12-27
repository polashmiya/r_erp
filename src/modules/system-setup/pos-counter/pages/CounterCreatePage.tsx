import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useCounter } from '../api';
import { CounterForm } from '../components/CounterForm';

export function CounterCreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const copyFrom = Number(params.get('copyFrom')) || 0;
  const source = useCounter(copyFrom);

  return (
    <PageState
      loading={source.isLoading}
      missing={copyFrom > 0 && !source.data}
      missingTitle={t('posCounter.notFound')}
      missingDescription={source.error?.message}
    >
      <CounterForm key={copyFrom} copyOf={source.data} />
    </PageState>
  );
}
