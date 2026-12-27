import { useTranslation } from 'react-i18next';
import type { ProfileBankDto } from '../types';
import { DetailsCard } from './DetailsCard';

const VISIBLE_DIGITS = 4;

const maskNumber = (value: string) =>
  value.length > VISIBLE_DIGITS ? `•••• ${value.slice(-VISIBLE_DIGITS)}` : value;

export function BankDetails({ record, masked }: { record: ProfileBankDto; masked?: boolean }) {
  const { t } = useTranslation();
  const account = record.BankAccountNumber;

  return (
    <DetailsCard
      title={t('party.sectionBank')}
      rows={[
        [t('party.bank'), record.BankName],
        [t('party.bankBranch'), record.BankBranchName],
        [t('party.routing'), record.RoutingNo, 'code'],
        [t('party.accountName'), record.BankAccountName],
        [t('party.accountNumber'), masked ? maskNumber(account) : account, 'code'],
        [t('party.mobileBanking'), record.MobileBankingName],
        [t('party.mobileBankingNumber'), record.MobileBankingNumber, 'code'],
      ]}
    />
  );
}
