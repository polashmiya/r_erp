import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useSupplier } from '../api';
import { SupplierForm } from '../components/SupplierForm';

export function SupplierProfileCreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const copyFrom = Number(params.get('copyFrom')) || 0;
  const source = useSupplier(copyFrom);

  return (
    <PageState
      loading={source.isLoading}
      missing={copyFrom > 0 && !source.data}
      missingTitle={t('supplierProfile.notFound')}
      missingDescription={source.error?.message}
    >
      <SupplierForm key={copyFrom} copyOf={source.data} />
    </PageState>
  );
}
