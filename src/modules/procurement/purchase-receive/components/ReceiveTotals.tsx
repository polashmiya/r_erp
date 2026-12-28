import { useTranslation } from 'react-i18next';
import { DocumentTotals, type TotalRow, type VatMode } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { sumLines } from '../calculation';

export interface ReceiveTotalsProps {
  totals: ReturnType<typeof sumLines>;
  vatMode: VatMode;
  paid?: number;
  pending?: number;
}

export function ReceiveTotals({ totals, vatMode, paid, pending }: ReceiveTotalsProps) {
  const { t } = useTranslation();
  const rows: TotalRow[] = [
    { label: t('document.qty'), value: formatQuantity(totals.qty) },
    { label: t('document.freeQty'), value: formatQuantity(totals.freeQty) },
    { label: t('document.gross'), value: formatMoney(totals.gross) },
    { label: t('document.discount'), value: formatMoney(totals.discount) },
    { label: t('purchaseReceive.subtotal'), value: formatMoney(totals.total) },
  ];
  if (vatMode)
    rows.push({
      label: t(vatMode === 1 ? 'document.vatIncluded' : 'document.vatAdded'),
      value: formatMoney(totals.vat),
    });
  rows.push(
    { label: t('document.otherCost'), value: formatMoney(totals.other) },
    { label: t('purchaseReceive.netPayable'), value: formatMoney(totals.net), strong: true },
  );
  if (paid !== undefined) rows.push({ label: t('purchaseReceive.paid'), value: formatMoney(paid) });
  if (pending !== undefined)
    rows.push({ label: t('purchaseReceive.pending'), value: formatMoney(pending) });

  return <DocumentTotals rows={rows} />;
}
