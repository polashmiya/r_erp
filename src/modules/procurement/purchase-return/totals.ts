import type { TFunction } from 'i18next';
import type { VatMode } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { ReturnAmounts } from './calculation';
import type { PurchaseReturnHeaderDto } from './types';

export const savedTotals = (header: PurchaseReturnHeaderDto): ReturnAmounts => ({
  qty: header.TotalQuantity,
  freeQty: header.TotalFreeQuantity,
  gross: header.TotalGrossCost,
  discount: header.TotalDiscount,
  vat: header.TotalVAT,
  other: header.TotalOtherCost,
  net: header.TotalNetCost,
});

export function totalRows(
  t: TFunction,
  totals: ReturnAmounts,
  vatMode: VatMode,
): [label: string, value: string][] {
  const rows: [string, string, boolean?][] = [
    [t('document.qty'), formatQuantity(totals.qty)],
    [t('document.freeQty'), formatQuantity(totals.freeQty), !totals.freeQty],
    [t('document.gross'), formatMoney(totals.gross)],
    [t('document.discount'), formatMoney(totals.discount), !totals.discount],
    [
      t(vatMode === 1 ? 'document.vatIncluded' : 'document.vatAdded'),
      formatMoney(totals.vat),
      !vatMode,
    ],
    [t('document.otherCost'), formatMoney(totals.other), !totals.other],
    [t('purchaseReturn.net'), formatMoney(totals.net)],
  ];
  return rows.filter(([, , hidden]) => !hidden).map(([label, value]) => [label, value]);
}
