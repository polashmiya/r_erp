import { Typography } from 'antd';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberCell, type NumberCellRef } from '@/kits/documents';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { codeOf, lineAmounts, lineProblem } from '../calculation';
import { LINE_LABELS, type StockChangeKind } from '../constants';
import { formatsOf } from '../totals';
import type { StockLine } from '../types';

const NO_SYMBOL = { symbol: false };
const money = (value: number) => formatMoney(value, NO_SYMBOL);

export function StockLineRow({
  kind,
  line,
  serial,
  isNewest,
  isLoading,
  onQty,
  onRemove,
  onShowStock,
  onNext,
}: {
  kind: StockChangeKind;
  line: StockLine;
  serial: number;
  isNewest: boolean;
  isLoading: boolean;
  onQty: (qty: number | null) => void;
  onRemove: () => void;
  onShowStock: () => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();
  const qty = useRef<NumberCellRef>(null);
  const problem = isLoading ? null : lineProblem(kind, line);
  const amounts = lineAmounts(kind, line);
  const format = formatsOf(kind);
  const labelOf = (key: string) => `${t(key)}: ${line.ItemName}`;
  const hasMoved = line.SystemStock !== undefined && line.SystemStock !== line.CurrentStock;
  const stockNote =
    kind === 'stockAdjustment'
      ? hasMoved && t('stockChange.wasIs', { qty: formatQuantity(line.SystemStock) })
      : line.PendingQty > 0 &&
        t('stockChange.reservedIs', { qty: formatQuantity(line.PendingQty) });

  useEffect(() => {
    if (isNewest) qty.current?.focus({ cursor: 'all' });
  }, [isNewest]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    onNext();
  };

  return (
    <tr>
      <td>{serial}</td>
      <td className="erp-lines__item">
        <TitleCell
          title={line.ItemName}
          subtitle={[codeOf(line), line.UomName, line.SupplierName].filter(Boolean).join(' · ')}
        />
        {problem && (
          <Typography.Text type="danger" className="erp-text-sm">
            {t(`stockChange.problem.${problem.key}`, { max: formatQuantity(problem.max) })}
          </Typography.Text>
        )}
      </td>
      <td className="erp-lines__num">{money(line.AverageCostPrice)}</td>
      <td className="erp-lines__num">{money(line.SalesPrice)}</td>
      <td className="erp-lines__num">
        <TitleCell
          title={line.stockKey ? formatQuantity(line.CurrentStock) : '—'}
          subtitle={line.stockKey && stockNote}
        />
      </td>
      <td className="erp-lines__money">
        <NumberCell
          ref={qty}
          aria-label={labelOf(LINE_LABELS[kind].entered)}
          value={line.Qty}
          precision={line.IsNoDecimalQty ? 0 : undefined}
          status={problem ? 'error' : undefined}
          onChange={onQty}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__num">{line.stockKey ? format.qty(amounts.result) : '—'}</td>
      <td className="erp-lines__num">
        <strong>{format.money(amounts.cost, NO_SYMBOL)}</strong>
      </td>
      <td className="erp-lines__num">{format.money(amounts.sales, NO_SYMBOL)}</td>
      <td>
        <RowActions
          actions={[
            {
              key: 'stock',
              label: labelOf('stockChange.warehouseStock'),
              icon: <AppIcon name="warehouse" />,
              onClick: onShowStock,
            },
            {
              key: 'remove',
              label: labelOf('document.remove'),
              icon: <AppIcon name="delete" />,
              danger: true,
              onClick: onRemove,
            },
          ]}
        />
      </td>
    </tr>
  );
}
