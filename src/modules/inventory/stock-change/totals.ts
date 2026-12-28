import type { TFunction } from 'i18next';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { sumLines } from './calculation';
import type { ItemDisposeHeaderDto } from './types';

export type ChangeSums = ReturnType<typeof sumLines>;

export const savedSums = (header: ItemDisposeHeaderDto): ChangeSums => ({
  items: header.TotalItems,
  qty: header.TotalQty,
  cost: header.TotalCost,
  sales: header.TotalSales,
});

export const totalRows = (t: TFunction, sums: ChangeSums): [label: string, value: string][] => [
  [t('document.sectionItems'), formatQuantity(sums.items)],
  [t('itemDispose.qty'), formatQuantity(sums.qty)],
  [t('stockChange.salesValue'), formatMoney(sums.sales)],
  [t('stockChange.cost'), formatMoney(sums.cost)],
];
