import { Typography } from 'antd';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberCell, type NumberCellRef } from '@/kits/documents';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { codeOf, lineAmounts, lineProblem } from '../calculation';
import type { StockLine } from '../types';

const money = (value: number) => formatMoney(value, { symbol: false });

export function StockLineRow({
  line,
  serial,
  isNewest,
  isLoading,
  onQty,
  onRemove,
  onShowStock,
  onNext,
}: {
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
  const problem = isLoading ? null : lineProblem(line);
  const amounts = lineAmounts(line);
  const labelOf = (key: string) => `${t(key)}: ${line.ItemName}`;
  const stock = (value: number) => (line.stockKey ? formatQuantity(value) : '—');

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
          title={stock(line.CurrentStock)}
          subtitle={
            line.stockKey &&
            line.PendingQty > 0 &&
            t('stockChange.reservedIs', { qty: formatQuantity(line.PendingQty) })
          }
        />
      </td>
      <td className="erp-lines__money">
        <NumberCell
          ref={qty}
          aria-label={labelOf('itemDispose.qty')}
          value={line.Qty}
          precision={line.IsNoDecimalQty ? 0 : undefined}
          status={problem ? 'error' : undefined}
          onChange={onQty}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__num">{stock(amounts.after)}</td>
      <td className="erp-lines__num">
        <strong>{money(amounts.cost)}</strong>
      </td>
      <td className="erp-lines__num">{money(amounts.sales)}</td>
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
