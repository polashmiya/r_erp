import { useTranslation } from 'react-i18next';
import { DetailSection, EmptyState, MiniStatGrid } from '@/shared/ui';
import { formatDate, formatMoney, formatNumber } from '@/shared/utils';
import { useSupplierStatistics } from '../api';

export function SupplierStatistics({ supplierId }: { supplierId: number }) {
  const { t } = useTranslation();
  const { data, error } = useSupplierStatistics(supplierId);

  return (
    <DetailSection title={t('supplierProfile.sectionStatistics')}>
      {error ? (
        <EmptyState title={t('party.statisticsFailed')} description={error.message} />
      ) : (
        <MiniStatGrid
          items={[
            {
              key: 'value',
              label: t('supplierProfile.statPurchases'),
              value: formatMoney(data?.TotalPurchaseValue),
              caption: t('supplierProfile.statPurchasesText'),
            },
            {
              key: 'payable',
              label: t('supplierProfile.statPayable'),
              value: formatMoney(data?.OutstandingPayable),
              caption: t('supplierProfile.statPayableText'),
            },
            {
              key: 'orders',
              label: t('supplierProfile.statOrders'),
              value: formatNumber(data?.TotalOrdersYtd),
              caption: t('supplierProfile.statOrdersText', {
                total: formatNumber(data?.TotalOrders),
              }),
            },
            {
              key: 'last',
              label: t('supplierProfile.statLast'),
              value: formatDate(data?.LastPurchaseDate),
              caption: t('supplierProfile.statLastText', {
                total: formatNumber(data?.ActiveItemCount),
              }),
            },
          ]}
        />
      )}
    </DetailSection>
  );
}
