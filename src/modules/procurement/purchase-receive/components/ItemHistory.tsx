import { Alert, Button, Skeleton } from 'antd';
import { useTranslation } from 'react-i18next';
import { DescriptionList, TitleCell } from '@/shared/ui';
import { formatDate, formatMoney, formatQuantity } from '@/shared/utils';
import { useItemHistory } from '../api';

export function ItemHistory({
  itemId,
  onUseCost,
}: {
  itemId: number;
  onUseCost: (cost: number) => void;
}) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useItemHistory(itemId);
  if (isLoading) return <Skeleton active title={false} />;
  if (!data)
    return (
      <Alert type="warning" showIcon title={error?.message || t('purchaseReceive.historyFailed')} />
    );

  const { Item, Purchases } = data;
  return (
    <>
      <DescriptionList
        columns={2}
        items={[
          {
            key: 'average',
            label: t('document.averageCost'),
            value: formatMoney(Item.AverageCostPrice),
          },
          {
            key: 'stock',
            label: t('purchaseReceive.totalStock'),
            value: formatQuantity(Item.TotalStock),
          },
        ]}
      />
      <section className="erp-stack is-tight">
        <h4 className="erp-cell-sub">{t('purchaseReceive.history')}</h4>
        {!Purchases.length && <span>{t('purchaseReceive.noHistory')}</span>}
        <ul className="erp-line-past">
          {Purchases.map((past) => (
            <li key={past.PurchaseReceiveId}>
              <TitleCell
                title={`${formatMoney(past.CostPrice)} × ${formatQuantity(past.Qty)}`}
                subtitle={`${formatDate(past.TransactionDate)} · ${past.SupplierName}`}
              />
              <Button
                size="small"
                aria-label={t('purchaseReceive.useCostOf', { code: past.PurchaseReceiveCode })}
                onClick={() => onUseCost(past.CostPrice)}
              >
                {t('purchaseReceive.use')}
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
