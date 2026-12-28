import { Button, Checkbox, InputNumber, Space, Tooltip, type InputNumberProps } from 'antd';
import { memo, useEffect, useRef, type ComponentRef, type KeyboardEvent, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon, RowActions, TitleCell, type RowAction } from '@/shared/ui';
import { currencySymbol, formatMoney, formatPercent, formatQuantity } from '@/shared/utils';
import { calculateLine, lineProblem, type BatchChange, type LineProblem } from '../calculation';
import { PERCENT_MAX } from '../constants';
import type { AmountType, ReceiveLine, VatMode } from '../types';

export interface LineRowProps {
  line: ReceiveLine;
  serial: number;
  vatMode: VatMode;
  checked: boolean;
  focusRequest: number;
  onChange: (itemId: number, patch: Partial<ReceiveLine>) => void;
  onCheck: (itemId: number, checked: boolean) => void;
  onFree: (itemId: number) => void;
  onHistory: (itemId: number) => void;
  onRemove: (itemId: number) => void;
  onNext: () => void;
}

const PROBLEM_FIELDS: Partial<Record<LineProblem, BatchChange['field'] | 'Qty'>> = {
  qty: 'Qty',
  wholeQty: 'Qty',
  discountPercent: 'Discount',
  discountAmount: 'Discount',
  vatPercent: 'Vat',
  vatAmount: 'Vat',
};

type NumberCellRef = ComponentRef<typeof InputNumber>;

function NumberCell(props: InputNumberProps<number> & { ref?: Ref<NumberCellRef> }) {
  return <InputNumber<number> min={0} controls={false} className="erp-number" {...props} />;
}

function AmountCell({
  label,
  type,
  value,
  invalid,
  onType,
  onValue,
  onKeyDown,
}: {
  label: string;
  type: AmountType;
  value: number | null;
  invalid?: boolean;
  onType: (type: AmountType) => void;
  onValue: (value: number | null) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}) {
  const { t } = useTranslation();
  const percent = type === 'Percent';
  return (
    <Space.Compact block>
      <NumberCell
        aria-label={label}
        value={value}
        max={percent ? PERCENT_MAX : undefined}
        status={invalid ? 'error' : undefined}
        onChange={onValue}
        onKeyDown={onKeyDown}
      />
      <Tooltip title={t(percent ? 'purchaseReceive.usePercent' : 'purchaseReceive.useAmount')}>
        <Button
          tabIndex={-1}
          aria-label={`${label}: ${t(percent ? 'purchaseReceive.usePercent' : 'purchaseReceive.useAmount')}`}
          onClick={() => onType(percent ? 'Amount' : 'Percent')}
        >
          {percent ? '%' : currencySymbol()}
        </Button>
      </Tooltip>
    </Space.Compact>
  );
}

export const LineRow = memo(function LineRow({
  line,
  serial,
  vatMode,
  checked,
  focusRequest,
  onChange,
  onCheck,
  onFree,
  onHistory,
  onRemove,
  onNext,
}: LineRowProps) {
  const { t } = useTranslation();
  const qty = useRef<NumberCellRef>(null);
  const amounts = calculateLine(line, vatMode);
  const problem = lineProblem(line, vatMode);
  const wrong = problem && PROBLEM_FIELDS[problem];
  const change = (patch: Partial<ReceiveLine>) => onChange(line.ItemId, patch);
  const labelOf = (key: string) => `${t(key)}: ${line.ItemName}`;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    onNext();
  };

  useEffect(() => {
    if (focusRequest) qty.current?.focus({ cursor: 'all' });
  }, [focusRequest]);

  const actions: RowAction[] = [
    {
      key: 'free',
      label: labelOf('purchaseReceive.freeItems'),
      icon: <AppIcon name="gift" />,
      onClick: () => onFree(line.ItemId),
    },
    {
      key: 'history',
      label: labelOf('purchaseReceive.history'),
      icon: <AppIcon name="history" />,
      onClick: () => onHistory(line.ItemId),
    },
    {
      key: 'remove',
      label: labelOf('purchaseReceive.remove'),
      icon: <AppIcon name="delete" />,
      danger: true,
      onClick: () => onRemove(line.ItemId),
    },
  ];

  return (
    <tr>
      <td>
        <Checkbox
          checked={checked}
          aria-label={labelOf('table.selectRow')}
          onChange={(event) => onCheck(line.ItemId, event.target.checked)}
        >
          {serial}
        </Checkbox>
      </td>
      <td className="erp-lines__item">
        <TitleCell
          title={line.ItemName}
          subtitle={[
            line.ItemCode,
            line.UomName,
            line.Stock !== null &&
              t('purchaseReceive.stockIs', { stock: formatQuantity(line.Stock) }),
          ]
            .filter(Boolean)
            .join(' · ')}
        />
        {line.FreeItems.map((free) => (
          <div key={free.ItemId} className="erp-cell-sub">
            {t('purchaseReceive.freeLine', { qty: formatQuantity(free.Qty), name: free.ItemName })}
          </div>
        ))}
      </td>
      <td className="erp-lines__qty">
        <NumberCell
          ref={qty}
          aria-label={labelOf('purchaseReceive.qty')}
          value={line.Qty}
          precision={line.WholeQty ? 0 : undefined}
          status={wrong === 'Qty' ? 'error' : undefined}
          onChange={(Qty) => change({ Qty })}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__money">
        <NumberCell
          aria-label={labelOf('purchaseReceive.cost')}
          value={line.CostPrice}
          onChange={(CostPrice) => change({ CostPrice })}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__amount">
        <AmountCell
          label={labelOf('purchaseReceive.discount')}
          type={line.DiscountType}
          value={line.DiscountValue}
          invalid={wrong === 'Discount'}
          onType={(DiscountType) => change({ DiscountType, DiscountValue: 0 })}
          onValue={(DiscountValue) => change({ DiscountValue })}
          onKeyDown={onKeyDown}
        />
      </td>
      {vatMode > 0 && (
        <td className="erp-lines__amount">
          <AmountCell
            label={labelOf('purchaseReceive.vat')}
            type={line.VatType}
            value={line.VatValue}
            invalid={wrong === 'Vat'}
            onType={(VatType) => change({ VatType, VatValue: 0 })}
            onValue={(VatValue) => change({ VatValue })}
            onKeyDown={onKeyDown}
          />
        </td>
      )}
      <td className="erp-lines__amount">
        <AmountCell
          label={labelOf('purchaseReceive.otherCost')}
          type={line.OtherCostType}
          value={line.OtherCostValue}
          onType={(OtherCostType) => change({ OtherCostType, OtherCostValue: 0 })}
          onValue={(OtherCostValue) => change({ OtherCostValue })}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__money">
        <NumberCell
          aria-label={labelOf('purchaseReceive.salePrice')}
          value={line.SalePrice}
          onChange={(SalePrice) => change({ SalePrice })}
          onKeyDown={onKeyDown}
        />
      </td>
      <td className="erp-lines__num">
        <TitleCell
          title={formatPercent(amounts.marginOnSale, 1)}
          subtitle={t('purchaseReceive.onCost', {
            percent: formatPercent(amounts.marginOnCost, 1),
          })}
        />
      </td>
      <td className="erp-lines__num">
        <strong>{formatMoney(amounts.net, { symbol: false })}</strong>
      </td>
      <td>
        <RowActions actions={actions} />
      </td>
    </tr>
  );
});
