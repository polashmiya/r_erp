import { PageState } from '@/shared/ui';
import { useOfficeOptions, usePointOfferOptions } from '../api';
import { CustomerForm } from '../components/CustomerForm';

export function CustomerProfileCreatePage() {
  const offices = useOfficeOptions();
  const offers = usePointOfferOptions();

  return (
    <PageState loading={offices.isLoading || offers.isLoading}>
      <CustomerForm
        defaults={{
          OfficeId: offices.data?.[0]?.value,
          PointOfferId: offers.data?.[0]?.value,
        }}
      />
    </PageState>
  );
}
