import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { PERCENT_MAX, type LineLayout, type VatMode } from '@/kits/documents';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { isCostHigh, itemAmounts, itemLineProblem } from '../calculation';
import type { ItemLine } from '../types';
import { problemNote } from './line-notes';

const money = (value: number) => formatMoney(value, { symbol: false });

export function useItemLayout(vatMode: VatMode) {
  const { t } = useTranslation();

  return useMemo((): LineLayout<ItemLine> => {
    const problemOf = (line: ItemLine) => itemLineProblem(line, vatMode);
    return {
      idOf: (line) => line.ItemId,
      nameOf: (line) => line.ItemName,
      detailOf: (line) =>
        [line.ItemCode, line.UomName, t('document.stockIs', { stock: formatQuantity(line.Stock) })]
          .filter(Boolean)
          .join(' · '),
      notesOf: (line) => {
        const problem = problemOf(line);
        if (problem) return [problemNote(t, problem, 'danger')];
        return isCostHigh(line) ? [problemNote(t, { key: 'highCost' }, 'warning')] : [];
      },
      cardOf: (line) => formatMoney(line.CostPrice),
      columns: [
        {
          key: 'lastCost',
          label: t('document.lastCost'),
          value: (line) => (line.LastCost > 0 ? money(line.LastCost) : '—'),
        },
        {
          key: 'qty',
          label: t('purchaseReturn.returnQty'),
          size: 'qty',
          isQty: true,
          input: (line) => ({
            value: line.Qty,
            precision: line.WholeQty ? 0 : undefined,
            status: ['qty', 'wholeQty', 'stock'].includes(problemOf(line)?.key ?? '')
              ? 'error'
              : undefined,
            patch: (Qty) => ({ Qty }),
          }),
        },
        {
          key: 'cost',
          label: t('document.cost'),
          size: 'money',
          input: (line) => ({
            value: line.CostPrice,
            status:
              problemOf(line)?.key === 'cost' ? 'error' : isCostHigh(line) ? 'warning' : undefined,
            patch: (CostPrice) => ({ CostPrice }),
          }),
        },
        ...(vatMode
          ? [
              {
                key: 'vat',
                label: t('purchaseReturn.vatPercent'),
                size: 'qty' as const,
                input: (line: ItemLine) => ({
                  value: line.VatPercent,
                  max: PERCENT_MAX,
                  patch: (VatPercent: number | null) => ({ VatPercent }),
                }),
              },
            ]
          : []),
        {
          key: 'salePrice',
          label: t('document.salePrice'),
          value: (line) => money(line.SalePrice),
        },
        {
          key: 'net',
          label: t('purchaseReturn.net'),
          isTotal: true,
          value: (line) => money(itemAmounts(line, vatMode).net),
        },
      ],
    };
  }, [t, vatMode]);
}
