import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useSupplier } from '../api';
import { SupplierForm } from '../components/SupplierForm';
import { SUPPLIER_PROFILE_LOCATION } from '../constants';

export function SupplierProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const supplier = useSupplier(Number(params.get('id')));

  return (
    <PageState
      loading={supplier.isLoading}
      missing={!supplier.data}
      missingTitle={t('supplierProfile.notFound')}
      missingDescription={supplier.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(SUPPLIER_PROFILE_LOCATION),
        },
      ]}
    >
      <SupplierForm key={supplier.data?.SupplierId} row={supplier.data} />
    </PageState>
  );
}
