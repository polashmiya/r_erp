import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useWallet } from '../api';
import { WalletForm } from '../components/WalletForm';

export function WalletCreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const copyFrom = Number(params.get('copyFrom')) || 0;
  const source = useWallet(copyFrom);

  return (
    <PageState
      loading={source.isLoading}
      missing={copyFrom > 0 && !source.data}
      missingTitle={t('wallet.notFound')}
      missingDescription={source.error?.message}
    >
      <WalletForm key={copyFrom} copyOf={source.data} />
    </PageState>
  );
}
