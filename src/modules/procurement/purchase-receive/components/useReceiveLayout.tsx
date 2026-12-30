import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { PERCENT_MAX, type LineInput, type LineLayout, type VatMode } from '@/kits/documents';
import { AppIcon } from '@/shared/ui';
import { currencySymbol, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import { calculateLine, lineProblem, type BatchChange, type LineProblem } from '../calculation';
import type { ReceiveLine } from '../types';

type AmountField = BatchChange['field'];

const PROBLEM_FIELDS: Partial<Record<LineProblem, AmountField | 'Qty'>> = {
  qty: 'Qty',
  wholeQty: 'Qty',
  discountPercent: 'Discount',
  discountAmount: 'Discount',
  vatPercent: 'Vat',
  vatAmount: 'Vat',
};

export function useReceiveLayout(vatMode: VatMode, onFree: (itemId: number) => void) {
  const { t } = useTranslation();

  return useMemo((): LineLayout<ReceiveLine> => {
    const wrongIn = (line: ReceiveLine) => {
      const problem = lineProblem(line, vatMode);
      return problem && PROBLEM_FIELDS[problem];
    };
    const amountOf =
      (field: AmountField) =>
      (line: ReceiveLine): LineInput<ReceiveLine> => {
        const type = `${field}Type` as const;
        const value = `${field}Value` as const;
        const percent = line[type] === 'Percent';
        return {
          value: line[value],
          max: percent ? PERCENT_MAX : undefined,
          status: wrongIn(line) === field ? 'error' : undefined,
          patch: (next) => ({ [value]: next }),
          unit: {
            text: percent ? '%' : currencySymbol(),
            label: t(percent ? 'purchaseReceive.usePercent' : 'purchaseReceive.useAmount'),
            patch: { [type]: percent ? 'Amount' : 'Percent', [value]: 0 },
          },
        };
      };

    return {
      idOf: (line) => line.ItemId,
      nameOf: (line) => line.ItemName,
      detailOf: (line) =>
        [
          line.ItemCode,
          line.UomName,
          line.Stock !== null && t('document.stockIs', { stock: formatQuantity(line.Stock) }),
        ]
          .filter(Boolean)
          .join(' · '),
      notesOf: (line) => {
        const problem = lineProblem(line, vatMode);
        const { marginOnSale } = calculateLine(line, vatMode);
        return [
          ...(problem
            ? [{ text: t(`purchaseReceive.problem.${problem}`), tone: 'danger' as const }]
            : []),
          ...(marginOnSale !== null && marginOnSale < 0
            ? [{ text: t('purchaseReceive.belowCost'), tone: 'warning' as const }]
            : []),
          ...line.FreeItems.map((free) => ({
            text: t('purchaseReceive.freeLine', {
              qty: formatQuantity(free.Qty),
              name: free.ItemName,
            }),
            tone: 'success' as const,
          })),
        ];
      },
      cardOf: (line) => formatMoney(line.CostPrice),
      columns: [
        {
          key: 'qty',
          label: t('document.qty'),
          size: 'qty',
          isQty: true,
          input: (line) => ({
            value: line.Qty,
            precision: line.WholeQty ? 0 : undefined,
            status: wrongIn(line) === 'Qty' ? 'error' : undefined,
            patch: (Qty) => ({ Qty }),
          }),
        },
        {
          key: 'cost',
          label: t('document.cost'),
          size: 'money',
          input: (line) => ({ value: line.CostPrice, patch: (CostPrice) => ({ CostPrice }) }),
        },
        {
          key: 'discount',
          label: t('document.discount'),
          size: 'amount',
          input: amountOf('Discount'),
        },
        {
          key: 'salePrice',
          label: t('document.salePrice'),
          size: 'money',
          input: (line) => ({ value: line.SalePrice, patch: (SalePrice) => ({ SalePrice }) }),
        },
        {
          key: 'net',
          label: t('purchaseReceive.netPayable'),
          isTotal: true,
          value: (line) => formatMoney(calculateLine(line, vatMode).net, { symbol: false }),
        },
        ...(vatMode
          ? [{ key: 'vat', label: t('document.vat'), inPanel: true, input: amountOf('Vat') }]
          : []),
        {
          key: 'other',
          label: t('document.otherCost'),
          inPanel: true,
          input: amountOf('OtherCost'),
        },
        {
          key: 'margin',
          label: t('purchaseReceive.margin'),
          inPanel: true,
          value: (line) => formatPercent(calculateLine(line, vatMode).marginOnSale, 1),
          note: (line) =>
            t('purchaseReceive.onCost', {
              percent: formatPercent(calculateLine(line, vatMode).marginOnCost, 1),
            }),
        },
      ],
      actionsOf: (line) => [
        {
          key: 'free',
          label: t('purchaseReceive.freeItems'),
          icon: <AppIcon name="gift" />,
          onClick: () => onFree(line.ItemId),
        },
      ],
    };
  }, [t, vatMode, onFree]);
}
