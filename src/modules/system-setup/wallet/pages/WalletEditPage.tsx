import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useWallet } from '../api';
import { WalletForm } from '../components/WalletForm';
import { WALLET_LOCATION } from '../constants';

export function WalletEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const wallet = useWallet(id);

  return (
    <PageState
      loading={wallet.isLoading}
      missing={!wallet.data}
      missingTitle={t('wallet.notFound')}
      missingDescription={wallet.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(WALLET_LOCATION),
        },
      ]}
    >
      <WalletForm key={id} row={wallet.data} />
    </PageState>
  );
}
