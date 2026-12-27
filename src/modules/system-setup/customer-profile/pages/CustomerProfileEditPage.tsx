import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useCustomer } from '../api';
import { CustomerForm } from '../components/CustomerForm';
import { CUSTOMER_PROFILE_LOCATION } from '../constants';

export function CustomerProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const customer = useCustomer(Number(params.get('id')));

  return (
    <PageState
      loading={customer.isLoading}
      missing={!customer.data}
      missingTitle={t('customerProfile.notFound')}
      missingDescription={customer.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(CUSTOMER_PROFILE_LOCATION),
        },
      ]}
    >
      <CustomerForm key={customer.data?.CustomerId} row={customer.data} />
    </PageState>
  );
}
