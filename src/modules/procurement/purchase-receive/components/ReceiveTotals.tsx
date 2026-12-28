import { useTranslation } from 'react-i18next';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { sumLines } from '../calculation';
import type { VatMode } from '../types';

export interface ReceiveTotalsProps {
  totals: ReturnType<typeof sumLines>;
  vatMode: VatMode;
  paid?: number;
  pending?: number;
}

export function ReceiveTotals({ totals, vatMode, paid, pending }: ReceiveTotalsProps) {
  const { t } = useTranslation();
  const rows: [label: string, value: string, kind?: 'strong'][] = [
    [t('purchaseReceive.qty'), formatQuantity(totals.qty)],
    [t('purchaseReceive.freeQty'), formatQuantity(totals.freeQty)],
    [t('purchaseReceive.gross'), formatMoney(totals.gross)],
    [t('purchaseReceive.discount'), formatMoney(totals.discount)],
    [t('purchaseReceive.subtotal'), formatMoney(totals.total)],
  ];
  if (vatMode)
    rows.push([
      t(vatMode === 1 ? 'purchaseReceive.vatIncluded' : 'purchaseReceive.vatAdded'),
      formatMoney(totals.vat),
    ]);
  rows.push(
    [t('purchaseReceive.otherCost'), formatMoney(totals.other)],
    [t('purchaseReceive.netPayable'), formatMoney(totals.net), 'strong'],
  );
  if (paid !== undefined) rows.push([t('purchaseReceive.paid'), formatMoney(paid)]);
  if (pending !== undefined) rows.push([t('purchaseReceive.pending'), formatMoney(pending)]);

  return (
    <dl className="erp-totals">
      {rows.map(([label, value, kind]) => (
        <div key={label} className={kind && `is-${kind}`}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
