import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useItem } from '../api';
import { ItemForm } from '../components/ItemForm';
import { ITEM_PROFILE_LOCATION } from '../constants';

export function ItemProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const item = useItem(Number(params.get('id')));

  return (
    <PageState
      loading={item.isLoading}
      missing={!item.data}
      missingTitle={t('itemProfile.notFound')}
      missingDescription={item.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(ITEM_PROFILE_LOCATION),
        },
      ]}
    >
      <ItemForm key={item.data?.ItemId} row={item.data} />
    </PageState>
  );
}
