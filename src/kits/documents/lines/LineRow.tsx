import { Checkbox } from 'antd';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon, RowActions, type RowAction } from '@/shared/ui';
import { LineField, LineValue } from './LineField';
import { LineTitle } from './LineTitle';
import type { LineHandlers, LineLayout } from './types';

export interface LineRowProps<Line> extends LineHandlers<Line> {
  layout: LineLayout<Line>;
  line: Line;
  serial: number;
  checked?: boolean;
  current?: boolean;
}

function Row<Line>({
  layout,
  line,
  serial,
  checked,
  current,
  onChange,
  onOpen,
  onCheck,
  onRemove,
}: LineRowProps<Line>) {
  const { t } = useTranslation();
  const id = layout.idOf(line);
  const actions: RowAction[] = (layout.actionsOf?.(line) ?? []).map((action) => ({
    ...action,
    label: `${action.label}: ${layout.nameOf(line)}`,
  }));
  if (onRemove)
    actions.push({
      key: 'remove',
      label: `${t('document.remove')}: ${layout.nameOf(line)}`,
      icon: <AppIcon name="delete" />,
      danger: true,
      onClick: () => onRemove(id),
    });

  return (
    <tr
      data-line={id}
      className={current ? 'is-current' : undefined}
      onFocus={() => onOpen(id)}
      onClick={() => onOpen(id)}
    >
      <td>
        {onCheck ? (
          <Checkbox
            checked={checked}
            aria-label={`${t('table.selectRow')}: ${layout.nameOf(line)}`}
            onChange={(event) => onCheck(id, event.target.checked)}
          >
            {serial}
          </Checkbox>
        ) : (
          serial
        )}
      </td>
      {!layout.hideItem && (
        <td className="erp-lines__item">
          <LineTitle layout={layout} line={line} />
        </td>
      )}
      {layout.columns
        .filter((column) => !column.inPanel)
        .map((column) => (
          <td
            key={column.key}
            data-qty={column.isQty}
            className={`erp-lines__${column.size ?? 'num'}${column.isNumber || !column.size ? ' erp-lines__num' : ''}`}
          >
            <LineField layout={layout} column={column} line={line} onChange={onChange} />
            <LineValue column={column} line={line} />
          </td>
        ))}
      {actions.length > 0 && (
        <td className="erp-lines__actions">
          <RowActions actions={actions} />
        </td>
      )}
    </tr>
  );
}

export const LineRow = memo(Row) as typeof Row;
