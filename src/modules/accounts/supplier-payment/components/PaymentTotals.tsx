import { useTranslation } from 'react-i18next';
import { DocumentTotals, type TotalRow } from '@/kits/documents';
import { formatMoney } from '@/shared/utils';
import { keysOf, paidOut, settledOf, totalsOf } from '../calculation';
import type { PaymentFormValues } from '../types';
import type { PayFrom } from './usePayFrom';

export function PaymentTotals({
  values,
  payFrom,
}: {
  values: Pick<PaymentFormValues, 'mode' | 'lines' | 'advanceAmount' | 'additionalAmount'>;
  payFrom: PayFrom;
}) {
  const { t } = useTranslation();
  const { mode, lines, advanceAmount, additionalAmount } = values;
  const totals = totalsOf(lines);
  const out = paidOut(values);
  const rowOf = (key: string, amount: number, strong?: boolean): TotalRow => ({
    label: t(`supplierPayment.${key}`, { name: payFrom.name }),
    value: formatMoney(amount),
    strong,
  });

  if (mode === 'clear') return <DocumentTotals rows={[rowOf('cleared', totals.rowAmount, true)]} />;

  return (
    <DocumentTotals
      rows={[
        ...keysOf(mode, true)
          .filter((key) => key === 'rowAmount' || totals[key])
          .map((key) => rowOf(`amount_${key}`, totals[key])),
        rowOf('settled', settledOf(totals)),
        ...(advanceAmount ? [rowOf('advance', advanceAmount)] : []),
        ...(additionalAmount ? [rowOf('additionalAmount', additionalAmount)] : []),
        rowOf(payFrom.name ? 'paidOutFrom' : 'paidOut', out, true),
        ...(payFrom.balance === undefined ? [] : [rowOf('balanceAfter', payFrom.balance - out)]),
      ]}
    />
  );
}
