import { memo } from 'react';
import { NumberStepper } from '@/shared/ui';
import { LineField, LineValue } from './LineField';
import { LineTitle } from './LineTitle';
import type { LineHandlers, LineLayout } from './types';

export interface LineCardProps<Line> extends LineHandlers<Line> {
  layout: LineLayout<Line>;
  line: Line;
}

function Card<Line>({ layout, line, onChange, onOpen }: LineCardProps<Line>) {
  const id = layout.idOf(line);
  const total = layout.columns.find((column) => column.isTotal);
  const qty = layout.columns.find((column) => column.isQty);
  const input = qty?.input?.(line);

  return (
    <li className="erp-line-card" data-line={id}>
      <button type="button" className="erp-line-card__open" onClick={() => onOpen(id)}>
        <LineTitle layout={layout} line={line} />
        {total && (
          <span className="erp-line-card__total">
            <LineValue column={total} line={line} />
          </span>
        )}
      </button>
      {qty && input && (
        <div className="erp-line-card__row">
          <span className="erp-cell-sub">{layout.cardOf?.(line)}</span>
          {input.unit || qty.isMoney ? (
            <LineField layout={layout} column={qty} line={line} onChange={onChange} />
          ) : (
            <NumberStepper
              aria-label={`${qty.label}: ${layout.nameOf(line)}`}
              value={input.value ?? undefined}
              max={input.max}
              precision={input.precision}
              status={input.status}
              disabled={input.disabled}
              onChange={(value) => onChange(id, input.patch(value ?? null))}
            />
          )}
        </div>
      )}
    </li>
  );
}

export const LineCard = memo(Card) as typeof Card;
