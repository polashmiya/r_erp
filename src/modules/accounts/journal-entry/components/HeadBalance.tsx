import { useTranslation } from 'react-i18next';
import { formatMoney } from '@/shared/utils';
import { useHeadBalance, type HeadBalance as Head } from '../api';

export function HeadBalance(head: Head) {
  const { t } = useTranslation();
  const { data } = useHeadBalance(head);
  return data === undefined ? null : t('journal.balanceIs', { amount: formatMoney(data) });
}
