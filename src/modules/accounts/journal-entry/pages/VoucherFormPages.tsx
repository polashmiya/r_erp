import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { useVoucher } from '@/kits/vouchers';
import { PageState } from '@/shared/ui';
import { VoucherForm } from '../components/VoucherForm';
import { JOURNAL_PENDING } from '../constants';

export const VoucherCreatePage = () => <VoucherForm />;

export function VoucherEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const { data, isLoading, error } = useVoucher({ id, isPosted: false });
  const isPending = data?.Status === 'Pending';

  return (
    <PageState
      loading={isLoading}
      missing={!isPending}
      missingTitle={data ? t('journal.onlyPending') : error?.message || t('journal.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(JOURNAL_PENDING),
        },
      ]}
    >
      <VoucherForm key={id} saved={data} />
    </PageState>
  );
}
