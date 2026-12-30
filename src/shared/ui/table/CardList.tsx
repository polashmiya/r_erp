import { Checkbox } from 'antd';
import type { ColumnType } from 'antd/es/table';
import type { HTMLAttributes, Key, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cellOf, partsOf } from './cell-value';
import { CARD_META_COLUMNS, DATE_COLUMN_KEY, SERIAL_COLUMN_KEY } from './constants';

export interface CardListProps<T> {
  columns: ColumnType<T>[];
  actions?: ColumnType<T>;
  rows: readonly T[];
  rowKey: (row: T, index: number) => Key;
  onRow?: (row: T, index: number) => HTMLAttributes<HTMLElement>;
  headingOf?: (row: T) => ReactNode;
  selection?: { selectedKeys: Key[]; onChange: (keys: Key[]) => void };
  empty: ReactNode;
}

export function CardList<T>({
  columns,
  actions,
  rows,
  rowKey,
  onRow,
  headingOf,
  selection,
  empty,
}: CardListProps<T>) {
  const { t } = useTranslation();
  const selected = selection?.selectedKeys ?? [];
  const { title, status, amount, others } = partsOf(
    columns.filter((c) => c.key !== SERIAL_COLUMN_KEY),
  );
  const isDate = (column: ColumnType<T>) => column.key === DATE_COLUMN_KEY;
  const meta = others
    .slice(0, CARD_META_COLUMNS)
    .sort((a, b) => Number(isDate(a)) - Number(isDate(b)));

  const toggle = (key: Key, checked: boolean) =>
    selection?.onChange(checked ? [...selected, key] : selected.filter((k) => k !== key));

  return (
    <div className="erp-cards">
      {rows.length === 0 ? (
        <div className="erp-cards__empty">{empty}</div>
      ) : (
        <ul className="erp-cards__list">
          {rows.map((row, index) => {
            const key = rowKey(row, index);
            const heading = headingOf?.(row);
            if (heading !== undefined)
              return (
                <li key={key} className="erp-cards__heading">
                  {heading}
                </li>
              );
            const props = onRow?.(row, index) ?? {};
            const checked = selected.includes(key);
            return (
              <li
                key={key}
                className={`erp-cards__item${props.className ? ` ${props.className}` : ''}${checked ? ' is-selected' : ''}`}
                onClick={props.onClick}
                onAuxClick={props.onAuxClick}
                onMouseEnter={props.onMouseEnter}
              >
                {selection && (
                  <Checkbox
                    className="erp-cards__check"
                    checked={checked}
                    aria-label={t('table.selectRow')}
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => toggle(key, event.target.checked)}
                  />
                )}
                <div className={`erp-cards__body${meta.length ? ' has-meta' : ''}`}>
                  <div className="erp-cards__title">{title && cellOf(title, row, index)}</div>
                  {meta.length > 0 && (
                    <div className="erp-cards__meta">
                      {meta.map((column) => (
                        <span
                          key={String(column.key)}
                          className={isDate(column) ? 'is-date' : undefined}
                        >
                          {column.align === 'end' && `${column.title as string} `}
                          {cellOf(column, row, index)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {(amount || status) && (
                  <div className="erp-cards__side">
                    {amount && (
                      <span className="erp-cards__amount">{cellOf(amount, row, index)}</span>
                    )}
                    {status && cellOf(status, row, index)}
                  </div>
                )}
                {actions && (
                  <div className="erp-cards__actions" onClick={(event) => event.stopPropagation()}>
                    {cellOf(actions, row, index)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
