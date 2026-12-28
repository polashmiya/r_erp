import { useTranslation } from 'react-i18next';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { PURCHASE_RECEIVE_API } from '../constants';
import type { PurchaseItemDto } from '../types';

export function useReceiveItems(isAdded: (itemId: number) => boolean) {
  const { t } = useTranslation();
  return {
    url: PURCHASE_RECEIVE_API.items,
    detailOf: (item: PurchaseItemDto) =>
      t('purchaseReceive.itemOption', {
        code: item.ItemCode || item.BarCode,
        stock: formatQuantity(item.WarehouseStock),
        unit: item.UomName,
        cost: formatMoney(item.LastCostPrice),
        average: formatMoney(item.AverageCostPrice),
      }),
    tagOf: (item: PurchaseItemDto) => isAdded(item.ItemId) && t('document.added'),
  };
}
