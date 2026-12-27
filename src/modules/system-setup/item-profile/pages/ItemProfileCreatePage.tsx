import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useItem } from '../api';
import { ItemForm } from '../components/ItemForm';

export function ItemProfileCreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const copyFrom = Number(params.get('copyFrom')) || 0;
  const source = useItem(copyFrom);

  return (
    <PageState
      loading={source.isLoading}
      missing={copyFrom > 0 && !source.data}
      missingTitle={t('itemProfile.notFound')}
      missingDescription={source.error?.message}
    >
      <ItemForm key={copyFrom} copyOf={source.data} />
    </PageState>
  );
}
