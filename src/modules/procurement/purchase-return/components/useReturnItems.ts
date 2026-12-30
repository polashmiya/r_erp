import { useTranslation } from 'react-i18next';
import type { ItemSource } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { PURCHASE_RETURN_API } from '../constants';
import type { ReturnItemDto } from '../types';

export function useReturnItems(
  supplierId?: number,
  asOfDate?: string | null,
): ItemSource<ReturnItemDto> {
  const { t } = useTranslation();
  return {
    url: PURCHASE_RETURN_API.items,
    params: { supplierId, asOfDate },
    detailOf: (item) =>
      t('purchaseReturn.itemOption', {
        code: item.ItemCode || item.BarCode,
        stock: formatQuantity(item.WarehouseStock),
        unit: item.UomName,
        cost: formatMoney(item.LastSupplierCost || item.LastCostPrice),
      }),
    blockedText: (item) =>
      item.WarehouseStock > 0
        ? undefined
        : t('purchaseReturn.itemNoStock', { name: item.ItemName }),
  };
}
