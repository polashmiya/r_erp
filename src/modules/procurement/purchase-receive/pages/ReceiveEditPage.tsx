import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useReceive } from '../api';
import { ReceiveForm } from '../components/ReceiveForm';
import { PURCHASE_RECEIVE_LOCATION, receiveViewPath } from '../constants';

export function ReceiveEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const receive = useReceive(id);

  if (receive.data?.Header.Status === 'Received')
    return <Navigate to={receiveViewPath(id)} replace />;

  return (
    <PageState
      loading={receive.isLoading}
      missing={!receive.data}
      missingTitle={t('purchaseReceive.notFound')}
      missingDescription={receive.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(PURCHASE_RECEIVE_LOCATION),
        },
      ]}
    >
      <ReceiveForm key={id} details={receive.data} />
    </PageState>
  );
}
