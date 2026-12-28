import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useReturn } from '../api';
import { ReturnForm } from '../components/ReturnForm';
import { PURCHASE_RETURN_LOCATION, returnViewPath } from '../constants';
import { isWithGrn } from '../request';

export function ReturnEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const { data, isLoading, error } = useReturn(id);

  if (data && data.Header.Status !== 'Pending') return <Navigate to={returnViewPath(id)} replace />;

  return (
    <PageState
      loading={isLoading}
      missing={!data}
      missingTitle={t('purchaseReturn.notFound')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(PURCHASE_RETURN_LOCATION),
        },
      ]}
    >
      {data && <ReturnForm key={id} withGrn={isWithGrn(data.Header)} details={data} />}
    </PageState>
  );
}
