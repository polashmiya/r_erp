import { useTranslation } from 'react-i18next';
import type { ItemSource } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { PURCHASE_RECEIVE_API } from '../constants';
import type { PurchaseItemDto } from '../types';

export function useReceiveItems(supplierId?: number): ItemSource<PurchaseItemDto> {
  const { t } = useTranslation();
  return {
    url: PURCHASE_RECEIVE_API.items,
    supplierId,
    detailOf: (item) =>
      t('purchaseReceive.itemOption', {
        code: item.ItemCode || item.BarCode,
        stock: formatQuantity(item.WarehouseStock),
        unit: item.UomName,
        cost: formatMoney(item.LastCostPrice),
        average: formatMoney(item.AverageCostPrice),
      }),
  };
}
