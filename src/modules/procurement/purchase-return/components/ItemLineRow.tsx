import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberCell, PERCENT_MAX, type NumberCellRef, type VatMode } from '@/kits/documents';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { isCostHigh, itemAmounts, itemLineProblem } from '../calculation';
import type { ItemLine } from '../types';
import { LineNote } from './LineNote';

const money = (value: number) => formatMoney(value, { symbol: false });

export function ItemLineRow({
  line,
  serial,
  vatMode,
  isNewest,
  onChange,
  onRemove,
  onNext,
}: {
  line: ItemLine;
  serial: number;
  vatMode: VatMode;
  isNewest: boolean;
  onChange: (patch: Partial<ItemLine>) => void;
  onRemove: () => void;
  onNext: () => void;
}) {
  const { t } = useTranslation();
  const qty = useRef<NumberCellRef>(null);
  const problem = itemLineProblem(line, vatMode);
  const highCost = isCostHigh(line);
  const note = problem ?? (highCost ? { key: 'highCost' } : null);
  const labelOf = (key: string) => `${t(key)}: ${line.ItemName}`;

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
          subtitle={[
            line.ItemCode,
            line.UomName,
            t('document.stockIs', { stock: formatQuantity(line.Stock) }),
          ]
            .filter(Boolean)
            .join(' · ')}
        />
        {note && <LineNote problem={note} isError={!!problem} />}
      </td>
      <td className="erp-lines__num">{line.LastCost > 0 ? money(line.LastCost) : '—'}</td>
      <td className="erp-lines__qty">
        <NumberCell
          ref={qty}
          aria-label={labelOf('purchaseReturn.returnQty')}
          value={line.Qty}
          precision={line.WholeQty ? 0 : undefined}
          status={problem && problem.key !== 'cost' && problem.key !== 'vat' ? 'error' : undefined}
          onChange={(Qty) => onChange({ Qty })}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__money">
        <NumberCell
          aria-label={labelOf('document.cost')}
          value={line.CostPrice}
          status={problem?.key === 'cost' ? 'error' : highCost ? 'warning' : undefined}
          onChange={(CostPrice) => onChange({ CostPrice })}
          onKeyDown={onKeyDown}
        />
      </td>
      {vatMode > 0 && (
        <td className="erp-lines__qty">
          <NumberCell
            aria-label={labelOf('purchaseReturn.vatPercent')}
            value={line.VatPercent}
            max={PERCENT_MAX}
            onChange={(VatPercent) => onChange({ VatPercent })}
            onKeyDown={onKeyDown}
          />
        </td>
      )}
      <td className="erp-lines__num">{money(line.SalePrice)}</td>
      <td className="erp-lines__num">
        <strong>{money(itemAmounts(line, vatMode).net)}</strong>
      </td>
      <td>
        <RowActions
          actions={[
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
