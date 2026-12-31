import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { roundAmount, type LineColumn, type LineLayout } from '@/kits/documents';
import { TitleCell } from '@/shared/ui';
import { formatDate, formatMoney } from '@/shared/utils';
import { keysOf, mayEnter, remainingOf } from '../calculation';
import type { AmountKey, PaymentLine, PaymentMode } from '../types';

const AMOUNT_DECIMALS = 2;
const money = (value: number) => formatMoney(value, { symbol: false });

const fullAmount = (line: PaymentLine) =>
  Math.max(roundAmount(remainingOf(line) + (line.rowAmount ?? 0)), 0);

export function usePaymentLayout(mode: PaymentMode, hasAdjustment: boolean, showSupplier: boolean) {
  const { t } = useTranslation();

  return useMemo((): LineLayout<PaymentLine> => {
    const amountColumn = (key: AmountKey): LineColumn<PaymentLine> => {
      const isMain = key === 'rowAmount';
      return {
        key,
        label: t(`supplierPayment.amount_${key}`),
        size: isMain ? 'pay' : 'money',
        isQty: isMain,
        input: (line) => ({
          value: line[key],
          precision: AMOUNT_DECIMALS,
          disabled: !mayEnter(line, key),
          status: remainingOf(line) < 0 && line[key] ? 'error' : undefined,
          patch: (amount) => ({ [key]: amount }),
          unit: isMain
            ? {
                text: t('supplierPayment.full'),
                label: t('supplierPayment.fullHint'),
                patch: { rowAmount: fullAmount(line) },
                isAction: true,
              }
            : undefined,
        }),
      };
    };
    const supplier: LineColumn<PaymentLine> = {
      key: 'supplier',
      label: t('document.supplier'),
      size: 'item',
      value: (line) => <TitleCell title={line.supplierName} subtitle={line.mobile} />,
    };

    return {
      itemLabel: t('supplierPayment.grn'),
      idOf: (line) => line.purchaseReceiveId,
      nameOf: (line) => line.purchaseReceiveCode,
      detailOf: (line) =>
        [
          formatDate(line.receiveDate),
          line.purchaseOrderCode,
          line.challanNO && t('document.challanIs', { no: line.challanNO }),
        ]
          .filter(Boolean)
          .join(' · '),
      notesOf: (line) =>
        remainingOf(line) < 0
          ? [
              {
                text: t('supplierPayment.onlyDue', { amount: money(line.pendingAmount) }),
                tone: 'danger',
              },
            ]
          : [],
      cardOf: (line) => `${t('supplierPayment.due')} ${formatMoney(line.pendingAmount)}`,
      columns: [
        ...(showSupplier ? [supplier] : []),
        {
          key: 'net',
          label: t('supplierPayment.net'),
          value: (line) => money(line.netAmount),
          note: (line) =>
            [
              line.vatAmount > 0 && t('supplierPayment.vatIs', { amount: money(line.vatAmount) }),
              line.returnAmount > 0 &&
                t('supplierPayment.returnedIs', { amount: money(line.returnAmount) }),
            ]
              .filter(Boolean)
              .join(' · '),
        },
        {
          key: 'paid',
          label: t('supplierPayment.paid'),
          value: (line) => money(line.paidAmount),
        },
        {
          key: 'due',
          label: t('supplierPayment.due'),
          value: (line) => money(line.pendingAmount),
        },
        ...keysOf(mode, hasAdjustment).map(amountColumn),
        {
          key: 'left',
          label: t('supplierPayment.left'),
          isTotal: true,
          value: (line) => money(remainingOf(line)),
        },
      ],
    };
  }, [t, mode, hasAdjustment, showSupplier]);
}
