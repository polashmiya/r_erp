import { useBankAccounts, useCashHeads, useHeadBalance } from '../api';
import type { PaymentFormValues } from '../types';

type PayFromInput = Pick<
  PaymentFormValues,
  'mode' | 'branchId' | 'cashId' | 'bankAccountId' | 'paymentDate'
>;

export function usePayFrom({ mode, branchId, cashId, bankAccountId, paymentDate }: PayFromInput) {
  const cashHeads = useCashHeads();
  const bankAccounts = useBankAccounts();
  const cash =
    mode === 'cash' && branchId ? cashHeads.rows?.find((head) => head.value === cashId) : undefined;
  const bank =
    mode === 'bank' && branchId
      ? bankAccounts.rows?.find((account) => account.value === bankAccountId)
      : undefined;
  const chartOfAccId = cash?.value ?? bank?.chartOfAccId;
  const balance = useHeadBalance({
    chartOfAccId,
    date: paymentDate,
    branchId: cash && branchId,
  });

  return {
    cashHeads: cashHeads.source,
    bankAccounts: bankAccounts.source,
    bank,
    chartOfAccId,
    name: cash?.label.trim() ?? bank?.label,
    balance: balance.data,
  };
}

export type PayFrom = ReturnType<typeof usePayFrom>;
