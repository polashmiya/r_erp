import { useTranslation } from 'react-i18next';
import { BarList, DetailSection, EmptyState, MiniStatGrid } from '@/shared/ui';
import { formatDate, formatMoney, formatNumber, formatPercent } from '@/shared/utils';
import { useCustomerStatistics } from '../api';
import { useOptionLabel } from '../labels';

export function CustomerStatistics({ customerId }: { customerId: number }) {
  const { t } = useTranslation();
  const optionLabel = useOptionLabel();
  const { data, error } = useCustomerStatistics(customerId);

  if (error)
    return (
      <DetailSection title={t('customerProfile.sectionStatistics')}>
        <EmptyState title={t('party.statisticsFailed')} description={error.message} />
      </DetailSection>
    );

  return (
    <DetailSection title={t('customerProfile.sectionStatistics')}>
      {!!data && data.CreditLimit > 0 && (
        <BarList
          items={[
            {
              key: 'credit',
              label: t('customerProfile.creditUsed', {
                used: formatMoney(data.OutstandingBalance),
                limit: formatMoney(data.CreditLimit),
              }),
              value: formatPercent(data.CreditUsedPercent),
              percent: data.CreditUsedPercent,
            },
          ]}
        />
      )}
      <MiniStatGrid
        items={[
          {
            key: 'tier',
            label: t('customerProfile.statTier'),
            value: data ? optionLabel(data.LoyaltyTier) : '—',
            caption: t('customerProfile.statTierText', {
              points: formatNumber(data?.BonusPoint, 2),
            }),
          },
          {
            key: 'purchases',
            label: t('customerProfile.statPurchases'),
            value: formatMoney(data?.TotalPurchaseValue),
            caption: t('customerProfile.statPurchasesText'),
          },
          {
            key: 'basket',
            label: t('customerProfile.statBasket'),
            value: formatMoney(data?.AverageBasket),
            caption: t('customerProfile.statBasketText', {
              total: formatNumber(data?.TotalOrders),
            }),
          },
          {
            key: 'last',
            label: t('customerProfile.statLast'),
            value: formatDate(data?.LastPurchaseDate),
            caption: t('customerProfile.statSince', { date: formatDate(data?.MemberSince) }),
          },
        ]}
      />
    </DetailSection>
  );
}
