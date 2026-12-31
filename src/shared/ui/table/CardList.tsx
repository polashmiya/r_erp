import { Button, Checkbox } from 'antd';
import type { ColumnType } from 'antd/es/table';
import type { HTMLAttributes, Key, MouseEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks/useDisclosure';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { cellOf, partsOf } from './cell-value';
import { CARD_META_COLUMNS, DATE_COLUMN_KEY, SERIAL_COLUMN_KEY } from './constants';
import { inControl } from './in-control';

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
  const sheet = useDisclosure<{ row: T; index: number }>();
  const shown = columns.filter((c) => c.key !== SERIAL_COLUMN_KEY);
  const { title, status, amount, others } = partsOf(shown);
  const hasMore = others.length > CARD_META_COLUMNS;
  const inSheet = (column?: ColumnType<T>) =>
    column && sheet.data && cellOf(column, sheet.data.row, sheet.data.index);
  const closeAfterControl = (event: MouseEvent) => inControl(event) && sheet.onClose();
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
            const opensSheet = hasMore && !props.onClick;
            const openSheet = () => sheet.onOpen({ row, index });
            const checked = selected.includes(key);
            return (
              <li
                key={key}
                className={`erp-cards__item${props.className ? ` ${props.className}` : ''}${opensSheet ? ' is-clickable' : ''}${checked ? ' is-selected' : ''}`}
                onClick={opensSheet ? (event) => !inControl(event) && openSheet() : props.onClick}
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
                {opensSheet && !actions && (
                  <div className="erp-cards__actions">
                    <Button
                      type="text"
                      icon={<AppIcon name="right" />}
                      aria-label={t('common.details')}
                      onClick={openSheet}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {hasMore && (
        <BottomSheet
          open={sheet.open}
          onClose={sheet.onClose}
          title={<span onClick={closeAfterControl}>{inSheet(title)}</span>}
        >
          <div className="erp-pairs" onClick={closeAfterControl}>
            {shown
              .filter((column) => column !== title)
              .map((column) => (
                <div key={String(column.key)}>
                  <span>{column.title as ReactNode}</span>
                  <div>{inSheet(column) || '—'}</div>
                </div>
              ))}
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
