import type { TFunction } from 'i18next';
import type { VatMode } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { sumLines } from './calculation';
import type { PurchaseReceiveHeaderDto } from './types';

export type ReceiveSums = ReturnType<typeof sumLines>;

export const savedSums = (header: PurchaseReceiveHeaderDto): ReceiveSums => ({
  qty: header.TotalQuantity,
  freeQty: header.TotalFreeQuantity,
  gross: header.TotalGrossCost,
  discount: header.TotalDiscount,
  total: header.TotalGrossCost - header.TotalDiscount,
  vat: header.TotalVAT,
  other: header.TotalOtherCost,
  net: header.TotalNetCost,
});

export function totalRows(
  t: TFunction,
  sums: ReceiveSums,
  vatMode: VatMode,
): [label: string, value: string][] {
  const rows: [string, string, boolean?][] = [
    [t('document.qty'), formatQuantity(sums.qty)],
    [t('document.freeQty'), formatQuantity(sums.freeQty), !sums.freeQty],
    [t('document.gross'), formatMoney(sums.gross)],
    [t('document.discount'), formatMoney(sums.discount), !sums.discount],
    [
      t(vatMode === 1 ? 'document.vatIncluded' : 'document.vatAdded'),
      formatMoney(sums.vat),
      !vatMode,
    ],
    [t('document.otherCost'), formatMoney(sums.other), !sums.other],
    [t('purchaseReceive.netPayable'), formatMoney(sums.net)],
  ];
  return rows.filter(([, , hidden]) => !hidden).map(([label, value]) => [label, value]);
}
