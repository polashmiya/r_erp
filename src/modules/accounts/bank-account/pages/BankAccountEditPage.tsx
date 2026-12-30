import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useBankAccount } from '../api';
import { BankAccountForm } from '../components/BankAccountForm';
import { BANK_ACCOUNT_LOCATION } from '../constants';

export function BankAccountEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const account = useBankAccount(id);

  return (
    <PageState
      loading={account.isLoading}
      missing={!account.data}
      missingTitle={account.error?.message || t('bankAccount.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(BANK_ACCOUNT_LOCATION),
        },
      ]}
    >
      <BankAccountForm key={id} row={account.data} />
    </PageState>
  );
}
