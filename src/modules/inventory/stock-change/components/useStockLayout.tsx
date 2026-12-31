import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LineColumn, LineLayout } from '@/kits/documents';
import { AppIcon } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { codeOf, lineAmounts, lineProblem, sameCount } from '../calculation';
import { LINE_LABELS, type StockChangeKind } from '../constants';
import { formatsOf } from '../totals';
import type { StockLine } from '../types';

const NO_SYMBOL = { symbol: false };

export function useStockLayout(
  kind: StockChangeKind,
  isLoading: boolean,
  onShowStock: (line: StockLine) => void,
) {
  const { t } = useTranslation();

  return useMemo((): LineLayout<StockLine> => {
    const isCount = kind === 'stockAdjustment';
    const labels = LINE_LABELS[kind];
    const format = formatsOf(kind);
    const problemOf = (line: StockLine) => (isLoading ? null : lineProblem(kind, line));
    const isWaiting = (line: StockLine) => problemOf(line)?.key === 'noCount';
    const prices: LineColumn<StockLine>[] = [
      {
        key: 'averageCost',
        label: t('document.averageCost'),
        value: (line) => formatMoney(line.AverageCostPrice, NO_SYMBOL),
      },
      {
        key: 'salePrice',
        label: t('document.salePrice'),
        value: (line) => formatMoney(line.SalesPrice, NO_SYMBOL),
      },
    ];

    return {
      idOf: (line) => line.ItemId,
      nameOf: (line) => line.ItemName,
      detailOf: (line) =>
        [codeOf(line), line.UomName, line.SupplierName].filter(Boolean).join(' · '),
      notesOf: (line) => {
        const problem = problemOf(line);
        if (!problem || isWaiting(line)) return [];
        return [
          {
            text: t(`stockChange.problem.${problem.key}`, { max: formatQuantity(problem.max) }),
            tone: 'danger',
          },
        ];
      },
      cardOf: (line) => `${t(labels.stock)} ${formatQuantity(line.CurrentStock)}`,
      columns: [
        ...(isCount ? [] : prices),
        {
          key: 'stock',
          label: t(labels.stock),
          value: (line) => (line.stockKey ? formatQuantity(line.CurrentStock) : '—'),
          note: (line) => {
            if (!line.stockKey) return null;
            if (!isCount)
              return (
                line.PendingQty > 0 &&
                t('stockChange.reservedIs', { qty: formatQuantity(line.PendingQty) })
              );
            return (
              line.SystemStock !== undefined &&
              line.SystemStock !== line.CurrentStock &&
              t('stockChange.wasIs', { qty: formatQuantity(line.SystemStock) })
            );
          },
        },
        {
          key: 'qty',
          label: t(labels.entered),
          size: isCount ? 'amount' : 'money',
          isQty: true,
          input: (line) => ({
            value: line.Qty,
            precision: line.IsNoDecimalQty ? 0 : undefined,
            status: problemOf(line) && !isWaiting(line) ? 'error' : undefined,
            patch: (Qty) => ({ Qty }),
            unit: isCount
              ? {
                  text: t('stockAdjustment.same'),
                  label: t('stockAdjustment.sameHint'),
                  patch: { Qty: sameCount(line) },
                  isAction: true,
                }
              : undefined,
          }),
        },
        {
          key: 'result',
          label: t(labels.result),
          value: (line) =>
            line.stockKey && line.Qty !== null ? format.qty(lineAmounts(kind, line).result) : '—',
        },
        {
          key: 'cost',
          label: t(`${kind}.cost`),
          isTotal: true,
          value: (line) => format.money(lineAmounts(kind, line).cost, NO_SYMBOL),
        },
        {
          key: 'sales',
          label: t(`${kind}.sales`),
          value: (line) => format.money(lineAmounts(kind, line).sales, NO_SYMBOL),
        },
      ],
      actionsOf: (line) => [
        {
          key: 'stock',
          label: t('stockChange.warehouseStock'),
          icon: <AppIcon name="warehouse" />,
          onClick: () => onShowStock(line),
        },
      ],
    };
  }, [t, kind, isLoading, onShowStock]);
}
