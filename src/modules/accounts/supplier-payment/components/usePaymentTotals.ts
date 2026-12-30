import { useTranslation } from 'react-i18next';
import type { TotalRow } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { keysOf, paidOut, settledOf, totalsOf } from '../calculation';
import type { PaymentFormValues } from '../types';
import type { PayFrom } from './usePayFrom';

export function usePaymentTotals(
  values: Pick<PaymentFormValues, 'mode' | 'lines' | 'advanceAmount' | 'additionalAmount'>,
  payFrom: PayFrom,
): TotalRow[] {
  const { t } = useTranslation();
  const { mode, lines, advanceAmount, additionalAmount } = values;
  const totals = totalsOf(lines);
  const out = paidOut(values);
  const rowOf = (key: string, amount: number, strong?: boolean): TotalRow => ({
    label: t(`supplierPayment.${key}`, { name: payFrom.name }),
    value: formatMoney(amount),
    strong,
  });

  if (mode === 'clear') return [rowOf('cleared', totals.rowAmount, true)];

  return [
    ...keysOf(mode, true)
      .filter((key) => key === 'rowAmount' || totals[key])
      .map((key) => rowOf(`amount_${key}`, totals[key])),
    rowOf('settled', settledOf(totals)),
    ...(advanceAmount ? [rowOf('advance', advanceAmount)] : []),
    ...(additionalAmount ? [rowOf('additionalAmount', additionalAmount)] : []),
    ...(payFrom.balance === undefined ? [] : [rowOf('balanceAfter', payFrom.balance - out)]),
    rowOf(payFrom.name ? 'paidOutFrom' : 'paidOut', out, true),
  ];
}
